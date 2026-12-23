import { requireReadable } from '@/lib/viewer';
import { getBankPurposesAction } from '@/app/actions/bank-purpose';
import { getBankTransactionsAction } from '@/app/actions/bank-transaction';
import type { BankPurpose } from '@/schemas/tables/m_bank_purposes';
import { IncomeExpenseView } from './income-expense-view';
import { PrivateUserNotice } from '@/components/viewer/private-user-notice';
import { redirect } from 'next/navigation';

export default async function IncomeExpensePage() {
  const context = await requireReadable();
  if (context.hideAll) {
    return <PrivateUserNotice displayName={context.displayName} />;
  }
  if (context.kind === 'viewer' && !context.settings.share_income_expense_screen) {
    redirect('/dashboard');
  }

  const result = await getBankTransactionsAction();
  const transactions = result.transactions || [];
  let purposes: BankPurpose[] = [];
  const listed = await getBankPurposesAction();
  if ('purposes' in listed) purposes = listed.purposes;

  return (
    <div className="aurialy">
      <div className="container mx-auto py-8 px-4">
        <IncomeExpenseView
          initialTransactions={transactions}
          purposes={purposes}
          isAuthenticated={context.canWrite}
        />
      </div>
    </div>
  );
}
