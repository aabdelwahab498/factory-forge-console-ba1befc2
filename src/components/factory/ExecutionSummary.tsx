import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { executionSnapshot } from "@/lib/execution-summary";
import { summarizeExecution } from "@/lib/execution-summary.functions";
import type { ExecutionDetail } from "@/types/factory";

export function ExecutionSummary({ execution }: { execution: ExecutionDetail }) {
  const summarize = useServerFn(summarizeExecution);
  const summary = useMutation({ mutationFn: summarize, retry: false });
  const hasEvidence = execution.logs.length > 0 || execution.pipeline.length > 0 || execution.errors.length > 0;

  return (
    <aside className="panel flex min-w-0 flex-col gap-4 p-4" aria-labelledby="ai-execution-summary" dir="rtl">
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <h2 id="ai-execution-summary" className="text-sm font-semibold">ملخص ذكي للتنفيذ</h2>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        ملخص مساعد للنتائج الحقيقية، وليس حكمًا من المصنع. عند الضغط تُرسل لقطة من المراحل والأخطاء وآخر 60 سطرًا إلى AI Gateway؛ تأكد أن السجلات لا تحتوي أسرارًا.
      </p>
      <Button
        className="w-full"
        disabled={summary.isPending || !hasEvidence}
        onClick={() => summary.mutate({ data: { consent: true, snapshot: executionSnapshot(execution) } })}
      >
        {summary.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
        {summary.isPending ? "جارٍ تلخيص النتائج…" : summary.data ? "طلب ملخص جديد" : "تلخيص النتائج باستخدام AI Gateway"}
      </Button>
      {!hasEvidence && <p className="text-xs text-muted-foreground">لا توجد مراحل أو سجلات أو أخطاء كافية للتلخيص بعد.</p>}
      <div aria-live="polite" aria-busy={summary.isPending} className="text-sm leading-7">
        {summary.isPending && <p className="text-muted-foreground">نحلّل لقطة النتائج الحالية. لن نغيّر التنفيذ أو نعيد الطلب تلقائيًا.</p>}
        {summary.data?.text && <p className="whitespace-pre-wrap break-words">{summary.data.text}</p>}
        {(summary.data?.error || summary.isError) && <p role="alert" className="mt-3 text-destructive">{summary.data?.error ?? "تعذّر الاتصال بخدمة الملخص. السجلات الأصلية ما زالت متاحة."}</p>}
      </div>
      {summary.data && <p className="border-t border-border pt-3 text-xs text-muted-foreground">الملخص لقطة وقت الطلب؛ لا يتحدث تلقائيًا مع السجلات. راجع النتائج الأصلية قبل اتخاذ قرار.</p>}
    </aside>
  );
}