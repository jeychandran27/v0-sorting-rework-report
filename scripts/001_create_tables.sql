-- Sorting/Rework Reports table
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Report Header
  report_number TEXT NOT NULL UNIQUE,
  report_type TEXT NOT NULL CHECK (report_type IN ('internal', 'external')),
  inspection_type TEXT NOT NULL CHECK (inspection_type IN ('IQC', 'IPQC', 'OQC')),
  report_date DATE NOT NULL DEFAULT CURRENT_DATE,
  car_bd_ref_no TEXT,
  prd_date_shift TEXT,
  supplier_subsidiaries TEXT,
  customer TEXT,
  part_name TEXT NOT NULL,
  part_code TEXT NOT NULL,
  
  -- QA/QC Finding
  lot_size INTEGER,
  sampling_size INTEGER,
  reject_quantity INTEGER,
  reject_percentage TEXT,
  
  -- Sorting / Rework Item checkboxes
  sorting_item_appearance BOOLEAN DEFAULT FALSE,
  sorting_item_function BOOLEAN DEFAULT FALSE,
  sorting_item_packing BOOLEAN DEFAULT FALSE,
  sorting_item_structure BOOLEAN DEFAULT FALSE,
  sorting_item_others BOOLEAN DEFAULT FALSE,
  sorting_item_others_text TEXT,
  
  -- QA/QC signatures
  reported_by_qc TEXT,
  approved_by_qc TEXT,
  
  -- Sorting / Rework Data (filled by Production)
  sorting_date DATE,
  sorting_lot_size INTEGER,
  sorting_reject_quantity INTEGER,
  sorting_reject_percentage TEXT,
  sorting_time_taken TEXT,
  sorting_manpower_used TEXT,
  sorting_or_rework TEXT CHECK (sorting_or_rework IN ('sorting', 'rework', NULL)),
  sorting_supervised_by TEXT,
  sorting_remarks TEXT,
  
  -- Sorting / Rework Process Flow
  process_flow_steps TEXT[],
  
  -- Final signatures
  reported_by_actionee TEXT,
  verified_by_qc TEXT,
  final_approved_by_qc TEXT,
  
  -- Workflow status
  status TEXT NOT NULL DEFAULT 'pending_production' CHECK (status IN (
    'pending_production',
    'in_progress',
    'pending_reinspection',
    'completed',
    'rejected'
  )),
  
  -- Metadata
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Defects found during QA/QC inspection
CREATE TABLE IF NOT EXISTS public.report_defects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  defect_no INTEGER NOT NULL,
  defect_description TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'major', 'minor')),
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Defects found during sorting/rework (Production fills this)
CREATE TABLE IF NOT EXISTS public.sorting_defects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  defect_no INTEGER NOT NULL,
  defect_description TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email notification log
CREATE TABLE IF NOT EXISTS public.email_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  sent_to TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent',
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_defects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sorting_defects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for reports - allow all authenticated users to read/write
-- (Both OQC and Production departments need access)
CREATE POLICY "authenticated_select_reports" ON public.reports
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "authenticated_insert_reports" ON public.reports
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);

CREATE POLICY "authenticated_update_reports" ON public.reports
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "authenticated_delete_reports" ON public.reports
  FOR DELETE TO authenticated USING (true);
  
-- RLS Policies for report_defects
CREATE POLICY "authenticated_select_defects" ON public.report_defects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "authenticated_insert_defects" ON public.report_defects
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "authenticated_update_defects" ON public.report_defects
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "authenticated_delete_defects" ON public.report_defects
  FOR DELETE TO authenticated USING (true);

-- RLS Policies for sorting_defects
CREATE POLICY "authenticated_select_sorting_defects" ON public.sorting_defects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "authenticated_insert_sorting_defects" ON public.sorting_defects
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "authenticated_update_sorting_defects" ON public.sorting_defects
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "authenticated_delete_sorting_defects" ON public.sorting_defects
  FOR DELETE TO authenticated USING (true);

-- RLS Policies for email_notifications
CREATE POLICY "authenticated_select_notifications" ON public.email_notifications
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "authenticated_insert_notifications" ON public.email_notifications
  FOR INSERT TO authenticated WITH CHECK (true);



-- Auto-generate report numbers
CREATE OR REPLACE FUNCTION generate_report_number()
RETURNS TRIGGER AS $$
DECLARE
  year_part TEXT;
  sequence_num INTEGER;
  new_number TEXT;
BEGIN
  year_part := TO_CHAR(CURRENT_DATE, 'YYYY');
  
  SELECT COUNT(*) + 1 INTO sequence_num
  FROM public.reports
  WHERE report_number LIKE 'SDM-QA-' || '%' || '-' || year_part;
  
  new_number := 'SDM-QA-' || LPAD(sequence_num::TEXT, 3, '0') || '-' || year_part;
  
  IF NEW.report_number IS NULL OR NEW.report_number = '' THEN
    NEW.report_number := new_number;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_generate_report_number
  BEFORE INSERT ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION generate_report_number();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_update_reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
