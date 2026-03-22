-- Fix: Replace permissive blocked_slots policy with admin-only
DROP POLICY "Authenticated can manage blocked slots" ON public.blocked_slots;

CREATE POLICY "Admins can insert blocked slots" ON public.blocked_slots FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete blocked slots" ON public.blocked_slots FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));