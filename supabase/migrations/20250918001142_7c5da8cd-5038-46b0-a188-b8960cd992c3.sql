-- Add admin role to the current user who's trying to login
INSERT INTO public.user_roles (user_id, role, assigned_by) 
VALUES ('b84b0a87-2c81-4f2e-99b4-dfc7525528fd', 'admin', 'b84b0a87-2c81-4f2e-99b4-dfc7525528fd')
ON CONFLICT (user_id, role) DO NOTHING;