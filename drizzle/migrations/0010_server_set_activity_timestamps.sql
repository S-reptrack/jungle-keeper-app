CREATE OR REPLACE FUNCTION public.enforce_server_created_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := now();
  ELSE
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_server_updated_at_on_insert()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_server_created_at ON public.feedings;
CREATE TRIGGER enforce_server_created_at BEFORE INSERT OR UPDATE ON public.feedings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_server_created_at();

DROP TRIGGER IF EXISTS enforce_server_created_at ON public.weight_records;
CREATE TRIGGER enforce_server_created_at BEFORE INSERT OR UPDATE ON public.weight_records
  FOR EACH ROW EXECUTE FUNCTION public.enforce_server_created_at();

DROP TRIGGER IF EXISTS enforce_server_created_at ON public.health_records;
CREATE TRIGGER enforce_server_created_at BEFORE INSERT OR UPDATE ON public.health_records
  FOR EACH ROW EXECUTE FUNCTION public.enforce_server_created_at();

DROP TRIGGER IF EXISTS enforce_server_updated_at_on_insert ON public.reptiles;
CREATE TRIGGER enforce_server_updated_at_on_insert BEFORE INSERT ON public.reptiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_server_updated_at_on_insert();