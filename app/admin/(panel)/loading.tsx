import { Spinner } from "@/components/ui/spinner";

export default function AdminLoading() {
  return (
    <div className="grid min-h-[60dvh] place-items-center">
      <Spinner size="lg" />
    </div>
  );
}
