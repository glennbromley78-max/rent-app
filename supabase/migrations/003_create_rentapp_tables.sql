-- Properties
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landlord_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  unit_count INTEGER NOT NULL DEFAULT 1,
  property_type TEXT NOT NULL DEFAULT 'apartment'
    CHECK (property_type IN ('apartment', 'house', 'condo', 'townhouse', 'commercial')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Units
CREATE TABLE IF NOT EXISTS public.units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  unit_number TEXT NOT NULL,
  bedrooms INTEGER NOT NULL DEFAULT 1,
  bathrooms NUMERIC(3,1) NOT NULL DEFAULT 1.0,
  square_feet INTEGER,
  monthly_rent NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'vacant'
    CHECK (status IN ('vacant', 'occupied', 'maintenance')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Leases
CREATE TABLE IF NOT EXISTS public.leases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  landlord_id UUID NOT NULL REFERENCES public.profiles(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  monthly_rent NUMERIC(10,2) NOT NULL,
  security_deposit NUMERIC(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'expired', 'terminated', 'pending')),
  lease_document_url TEXT,
  terms JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL REFERENCES public.leases(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.profiles(id),
  amount NUMERIC(10,2) NOT NULL,
  due_date DATE NOT NULL,
  paid_date DATE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'overdue', 'partial', 'waived')),
  payment_method TEXT,
  transaction_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_tenant ON public.payments(tenant_id, due_date);
CREATE INDEX IF NOT EXISTS idx_payments_lease ON public.payments(lease_id, due_date);

-- Maintenance Requests
CREATE TABLE IF NOT EXISTS public.maintenance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.profiles(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium'
    CHECK (priority IN ('low', 'medium', 'high', 'emergency')),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  images JSONB DEFAULT '[]',
  assigned_to TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('payment_reminder', 'payment_received',
    'maintenance_update', 'lease_expiring', 'announcement', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- RLS
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Properties: landlords manage their own
CREATE POLICY "Landlords manage own properties"
  ON public.properties FOR ALL USING (auth.uid() = landlord_id);

-- Units: through property ownership
CREATE POLICY "Landlords manage own units"
  ON public.units FOR ALL
  USING (EXISTS (SELECT 1 FROM public.properties WHERE id = property_id AND landlord_id = auth.uid()));

CREATE POLICY "Tenants view their units"
  ON public.units FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.leases WHERE unit_id = id AND tenant_id = auth.uid() AND status = 'active'));

-- Leases
CREATE POLICY "Tenants view own leases"
  ON public.leases FOR SELECT USING (auth.uid() = tenant_id);

CREATE POLICY "Landlords manage leases"
  ON public.leases FOR ALL USING (auth.uid() = landlord_id);

-- Payments
CREATE POLICY "Tenants view own payments"
  ON public.payments FOR SELECT USING (auth.uid() = tenant_id);

CREATE POLICY "Landlords view tenant payments"
  ON public.payments FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.leases WHERE id = lease_id AND landlord_id = auth.uid()));

CREATE POLICY "Landlords insert payments"
  ON public.payments FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.leases WHERE id = lease_id AND landlord_id = auth.uid()));

-- Maintenance Requests
CREATE POLICY "Tenants manage own maintenance requests"
  ON public.maintenance_requests FOR ALL USING (auth.uid() = tenant_id);

CREATE POLICY "Landlords view maintenance requests"
  ON public.maintenance_requests FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.units u
    JOIN public.properties p ON p.id = u.property_id
    WHERE u.id = unit_id AND p.landlord_id = auth.uid()
  ));

CREATE POLICY "Landlords update maintenance requests"
  ON public.maintenance_requests FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.units u
    JOIN public.properties p ON p.id = u.property_id
    WHERE u.id = unit_id AND p.landlord_id = auth.uid()
  ));

-- Notifications
CREATE POLICY "Users manage own notifications"
  ON public.notifications FOR ALL USING (auth.uid() = user_id);

-- Enable realtime for artifacts (for live preview)
ALTER PUBLICATION supabase_realtime ADD TABLE public.artifacts;
