'use client';

import { useRef, useState } from 'react';
import { format } from 'date-fns';
import { Loader2, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { createManualBankTransactionsAction } from '@/app/actions/bank-transaction';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { WeekdayDate } from '@/components/weekday-date';
import {
  validateManualBankTransactionDrafts,
  type ManualBankTransactionDraft,
  type ManualBankTransactionInput,
  type ManualDraftFieldErrors,
} from '@/lib/bank-transaction-manual';
import { bankTransactionMemoMaxLength, type BankTransactionRow } from '@/schemas';
import {
  bankPurposeTextColor,
  unsetBankPurposeValue,
  type BankPurpose,
} from '@/schemas/tables/m_bank_purposes';

type ManualTransactionModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  purposes: BankPurpose[];
  onImported: (transactions: BankTransactionRow[]) => void;
};

function createDefaultDraft(id: string): ManualBankTransactionDraft {
  return {
    id,
    txn_date: format(new Date(), 'yyyy-MM-dd'),
    txn_type: '支払',
    amount: '0',
    description: '',
    purpose_id: null,
    memo: '',
  };
}

export function ManualTransactionModal({
  open,
  onOpenChange,
  purposes,
  onImported,
}: ManualTransactionModalProps) {
  const nextRowIdRef = useRef(2);
  const [step, setStep] = useState<'edit' | 'confirm'>('edit');
  const [drafts, setDrafts] = useState<ManualBankTransactionDraft[]>(() => [
    createDefaultDraft('row-1'),
  ]);
  const [rowErrors, setRowErrors] = useState<Record<string, ManualDraftFieldErrors>>({});
  const [validatedRecords, setValidatedRecords] = useState<ManualBankTransactionInput[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetState = () => {
    nextRowIdRef.current = 2;
    setStep('edit');
    setDrafts([createDefaultDraft('row-1')]);
    setRowErrors({});
    setValidatedRecords([]);
    setIsSubmitting(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return;
    if (!nextOpen) {
      resetState();
    }
    onOpenChange(nextOpen);
  };

  const updateDraft = <K extends keyof ManualBankTransactionDraft>(
    rowId: string,
    field: K,
    value: ManualBankTransactionDraft[K],
  ) => {
    setDrafts((prev) => prev.map((row) => (row.id === rowId ? { ...row, [field]: value } : row)));
    setRowErrors((prev) => {
      if (!prev[rowId]) return prev;
      const next = { ...prev };
      const updated = { ...next[rowId] };
      delete updated[field as keyof ManualDraftFieldErrors];
      if (Object.keys(updated).length === 0) {
        delete next[rowId];
      } else {
        next[rowId] = updated;
      }
      return next;
    });
  };

  const addRow = () => {
    const id = `row-${nextRowIdRef.current}`;
    nextRowIdRef.current += 1;
    setDrafts((prev) => [...prev, createDefaultDraft(id)]);
  };

  const removeRow = (rowId: string) => {
    setDrafts((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((row) => row.id !== rowId);
    });
    setRowErrors((prev) => {
      if (!prev[rowId]) return prev;
      const next = { ...prev };
      delete next[rowId];
      return next;
    });
  };

  const handleNext = () => {
    const validated = validateManualBankTransactionDrafts(drafts);
    if (!validated.ok) {
      setRowErrors(validated.rowErrors);
      toast.error('入力内容を確認してください');
      return;
    }
    setRowErrors({});
    setValidatedRecords(validated.records);
    setStep('confirm');
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const result = await createManualBankTransactionsAction({ records: validatedRecords });
      if ('error' in result && result.error) {
        toast.error(result.error.message);
        return;
      }
      if (result.transactions) {
        onImported(result.transactions);
      }
      const count = result.insertedCount ?? validatedRecords.length;
      resetState();
      onOpenChange(false);
      toast.success(`${count}件の明細を追加しました`);
    } catch {
      toast.error('明細の追加に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const purposeById = new Map(purposes.map((purpose) => [purpose.id, purpose]));

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85vh] w-[95vw] overflow-y-auto sm:max-w-4xl xl:max-w-6xl">
        {step === 'edit' ? (
          <>
            <DialogHeader>
              <DialogTitle>手動取り込み</DialogTitle>
              <DialogDescription>
                明細を直接入力して追加します。日付・取引名・金額（1円以上）は必須です。
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 xl:space-y-2">
              <div
                aria-hidden="true"
                className="hidden xl:grid xl:grid-cols-[150px_96px_116px_minmax(0,1fr)_148px_minmax(0,1fr)_68px] xl:gap-2 xl:px-3 text-xs font-medium text-muted-foreground"
              >
                <span>日付 *</span>
                <span>取引名 *</span>
                <span>金額（円） *</span>
                <span>摘要</span>
                <span>用途</span>
                <span>メモ</span>
                <span className="text-right">操作</span>
              </div>

              {drafts.map((row, index) => {
                const errors = rowErrors[row.id] ?? {};
                const selectedPurpose =
                  row.purpose_id !== null ? purposeById.get(row.purpose_id) : undefined;
                return (
                  <div
                    key={row.id}
                    className="rounded-lg border p-3 xl:px-3 xl:py-2"
                    data-testid={`manual-row-${index}`}
                  >
                    <div className="mb-2 text-sm font-medium xl:hidden">行 {index + 1}</div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[150px_96px_116px_minmax(0,1fr)_148px_minmax(0,1fr)_68px] xl:items-start xl:gap-2">
                      <div className="space-y-1">
                        <Label htmlFor={`manual-date-${row.id}`} className="xl:sr-only">
                          日付 *
                        </Label>
                        <Input
                          id={`manual-date-${row.id}`}
                          type="date"
                          value={row.txn_date}
                          onChange={(e) => updateDraft(row.id, 'txn_date', e.target.value)}
                          aria-invalid={Boolean(errors.txn_date)}
                        />
                        {errors.txn_date && (
                          <p className="text-xs text-destructive">{errors.txn_date}</p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`manual-type-${row.id}`} className="xl:sr-only">
                          取引名 *
                        </Label>
                        <Select
                          value={row.txn_type}
                          onValueChange={(value) =>
                            updateDraft(row.id, 'txn_type', value as '支払' | '入金')
                          }
                        >
                          <SelectTrigger
                            id={`manual-type-${row.id}`}
                            className="w-full cursor-pointer"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="支払" className="cursor-pointer">
                              支払
                            </SelectItem>
                            <SelectItem value="入金" className="cursor-pointer">
                              入金
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {errors.txn_type && (
                          <p className="text-xs text-destructive">{errors.txn_type}</p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`manual-amount-${row.id}`} className="xl:sr-only">
                          金額（円） *
                        </Label>
                        <Input
                          id={`manual-amount-${row.id}`}
                          type="number"
                          min={0}
                          step={1}
                          value={row.amount}
                          onChange={(e) => updateDraft(row.id, 'amount', e.target.value)}
                          aria-invalid={Boolean(errors.amount)}
                        />
                        {errors.amount && (
                          <p className="text-xs text-destructive">{errors.amount}</p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`manual-description-${row.id}`} className="xl:sr-only">
                          摘要
                        </Label>
                        <Input
                          id={`manual-description-${row.id}`}
                          type="text"
                          value={row.description}
                          onChange={(e) => updateDraft(row.id, 'description', e.target.value)}
                          placeholder="店舗名など"
                          maxLength={255}
                          aria-invalid={Boolean(errors.description)}
                        />
                        {errors.description && (
                          <p className="text-xs text-destructive">{errors.description}</p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`manual-purpose-${row.id}`} className="xl:sr-only">
                          用途
                        </Label>
                        <Select
                          value={
                            row.purpose_id !== null ? String(row.purpose_id) : unsetBankPurposeValue
                          }
                          onValueChange={(value) =>
                            updateDraft(
                              row.id,
                              'purpose_id',
                              value === unsetBankPurposeValue ? null : Number(value),
                            )
                          }
                        >
                          <SelectTrigger
                            id={`manual-purpose-${row.id}`}
                            className="w-full cursor-pointer"
                            style={
                              selectedPurpose
                                ? { color: bankPurposeTextColor(selectedPurpose.text_color) }
                                : undefined
                            }
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={unsetBankPurposeValue} className="cursor-pointer">
                              未設定
                            </SelectItem>
                            {purposes.map((purpose) => (
                              <SelectItem
                                key={purpose.id}
                                value={String(purpose.id)}
                                className="cursor-pointer"
                                style={{ color: bankPurposeTextColor(purpose.text_color) }}
                              >
                                {purpose.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`manual-memo-${row.id}`} className="xl:sr-only">
                          メモ
                        </Label>
                        <Input
                          id={`manual-memo-${row.id}`}
                          type="text"
                          value={row.memo}
                          onChange={(e) => updateDraft(row.id, 'memo', e.target.value)}
                          placeholder="何に使ったか"
                          maxLength={bankTransactionMemoMaxLength}
                          aria-invalid={Boolean(errors.memo)}
                        />
                        {errors.memo && <p className="text-xs text-destructive">{errors.memo}</p>}
                      </div>

                      <div className="flex items-center justify-end gap-1 sm:col-span-2 lg:col-span-3 xl:col-span-1 xl:pt-0.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 cursor-pointer"
                          onClick={addRow}
                          aria-label={`行 ${index + 1} の後に追加`}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 cursor-pointer"
                          onClick={() => removeRow(row.id)}
                          disabled={drafts.length <= 1}
                          aria-label={`行 ${index + 1} を削除`}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <DialogFooter>
              <Button type="button" className="cursor-pointer" onClick={handleNext}>
                次へ
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>取り込み内容の確認</DialogTitle>
              <DialogDescription>
                以下の{validatedRecords.length}件を明細一覧に追加します。よろしいですか？
              </DialogDescription>
            </DialogHeader>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>日付</TableHead>
                  <TableHead>取引名</TableHead>
                  <TableHead className="text-right">金額</TableHead>
                  <TableHead>摘要</TableHead>
                  <TableHead>用途</TableHead>
                  <TableHead>メモ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {validatedRecords.map((record, index) => {
                  const purpose =
                    record.purpose_id != null ? purposeById.get(record.purpose_id) : undefined;
                  return (
                    <TableRow key={`${record.txn_date}-${index}`}>
                      <TableCell>
                        <WeekdayDate
                          date={new Date(`${record.txn_date}T00:00:00`)}
                          pattern="yyyy/MM/dd (E)"
                        />
                      </TableCell>
                      <TableCell
                        className={record.txn_type === '支払' ? 'text-red-600' : 'text-cyan-600'}
                      >
                        {record.txn_type}
                      </TableCell>
                      <TableCell className="text-right">
                        {record.amount.toLocaleString('ja-JP')}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {record.description ?? '-'}
                      </TableCell>
                      <TableCell
                        style={
                          purpose ? { color: bankPurposeTextColor(purpose.text_color) } : undefined
                        }
                      >
                        {purpose ? purpose.name : '未設定'}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">{record.memo ?? '-'}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                onClick={() => setStep('edit')}
                disabled={isSubmitting}
              >
                戻る
              </Button>
              <Button
                type="button"
                className="cursor-pointer"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                取り込み実行
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
