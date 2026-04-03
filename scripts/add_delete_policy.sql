-- Add DELETE policy for reports table
CREATE POLICY "authenticated_delete_reports" 
ON public.reports 
FOR DELETE 
TO authenticated 
USING (auth.uid() = created_by);
