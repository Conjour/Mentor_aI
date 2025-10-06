import { CurrencyDisplay } from '../CurrencyDisplay';

export default function CurrencyDisplayExample() {
  return (
    <div className="p-8 bg-background flex gap-4">
      <CurrencyDisplay amount={1250} />
      <CurrencyDisplay amount={3450} />
    </div>
  );
}
