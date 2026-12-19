import TechSpinner from "@/components/ui/TechSpinner";

export default function RegisterLoading() {
  return (
    <div className="min-h-dvh grid place-items-center px-4">
      <div className="flex flex-col items-center gap-4">
        <TechSpinner size={44} />
        <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-faint" dir="ltr">ELMOORX · SIGNUP</p>
      </div>
    </div>
  );
}
