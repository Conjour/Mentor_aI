import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, DollarSign, TrendingDown, Calendar, Trash2, PieChart } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format, startOfMonth, endOfMonth } from "date-fns";

const categories = [
  { value: "utilities", label: "Utilities", color: "bg-blue-500" },
  { value: "necessities", label: "Necessities", color: "bg-green-500" },
  { value: "entertainment", label: "Entertainment", color: "bg-purple-500" },
  { value: "food", label: "Food & Dining", color: "bg-orange-500" },
  { value: "transport", label: "Transportation", color: "bg-yellow-500" },
  { value: "healthcare", label: "Healthcare", color: "bg-red-500" },
  { value: "other", label: "Other", color: "bg-gray-500" },
];

const paymentMethods = ["Cash", "Credit Card", "Debit Card", "Bank Transfer", "Digital Wallet"];

export default function FinancialJournal() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), "yyyy-MM"));
  const [activeTab, setActiveTab] = useState("transactions");

  // Form state
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [description, setDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [notes, setNotes] = useState("");

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "financial-transactions"],
    enabled: !!user?.id,
  });

  const { data: monthlySummary = [], isLoading: summaryLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "financial-summary", selectedMonth],
    enabled: !!user?.id && activeTab === "summary",
  });

  const createTransactionMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        amount: Math.round(parseFloat(data.amount) * 100), // Convert to cents
      };
      return apiRequest("POST", `/api/users/${user?.id}/financial-transactions`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "financial-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "financial-summary"] });
      toast({ title: "Transaction added successfully!" });
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to add transaction",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: async (id: string) =>
      apiRequest("DELETE", `/api/users/${user?.id}/financial-transactions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "financial-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "financial-summary"] });
      toast({ title: "Transaction deleted" });
    },
  });

  const resetForm = () => {
    setAmount("");
    setCategory("");
    setSubcategory("");
    setDescription("");
    setPaymentMethod("");
    setDate(format(new Date(), "yyyy-MM-dd"));
    setNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || !category || !description || !date) {
      toast({
        title: "Missing required fields",
        description: "Please fill in amount, category, description, and date",
        variant: "destructive",
      });
      return;
    }

    createTransactionMutation.mutate({
      userId: user?.id,
      amount,
      category,
      subcategory: subcategory || null,
      description,
      paymentMethod: paymentMethod || null,
      date,
      notes: notes || null,
    });
  };

  const getCategoryColor = (cat: string) => {
    return categories.find((c) => c.value === cat)?.color || "bg-gray-500";
  };

  const getCategoryLabel = (cat: string) => {
    return categories.find((c) => c.value === cat)?.label || cat;
  };

  const currentMonthTotal = transactions
    .filter((t: any) => t.date.startsWith(selectedMonth))
    .reduce((sum: number, t: any) => sum + t.amount, 0);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-financial-journal">Financial Journal</h1>
          <p className="text-muted-foreground">Track your spending habits and view financial insights</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-transaction">
              <Plus className="w-4 h-4 mr-2" />
              Add Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Transaction</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount ($) *</Label>
                <Input
                  id="amount"
                  type="text"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  data-testid="input-amount"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                          {cat.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Input
                  id="description"
                  placeholder="e.g., Electric bill, Groceries"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  data-testid="input-description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subcategory">Subcategory (Optional)</Label>
                <Input
                  id="subcategory"
                  placeholder="e.g., Electricity, Produce"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  data-testid="input-subcategory"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-method">Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger data-testid="select-payment-method">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  data-testid="input-date"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  data-testid="input-notes"
                />
              </div>

              <DialogFooter>
                <Button
                  type="submit"
                  disabled={createTransactionMutation.isPending}
                  data-testid="button-submit-transaction"
                >
                  {createTransactionMutation.isPending ? "Adding..." : "Add Transaction"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-month-total">
              ${(currentMonthTotal / 100).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {transactions.filter((t: any) => t.date.startsWith(selectedMonth)).length} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-count">
              {transactions.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">All Time Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-all-time-total">
              ${(transactions.reduce((sum: number, t: any) => sum + t.amount, 0) / 100).toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="transactions" data-testid="tab-transactions">Transactions</TabsTrigger>
          <TabsTrigger value="summary" data-testid="tab-summary">Monthly Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your spending history</CardDescription>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading transactions...</div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No transactions yet. Click "Add Transaction" to get started.
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((transaction: any) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                      data-testid={`transaction-${transaction.id}`}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`w-2 h-12 rounded ${getCategoryColor(transaction.category)}`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold" data-testid={`text-description-${transaction.id}`}>
                              {transaction.description}
                            </h4>
                            <Badge variant="outline" className="text-xs">
                              {getCategoryLabel(transaction.category)}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                            <span data-testid={`text-date-${transaction.id}`}>{transaction.date}</span>
                            {transaction.paymentMethod && (
                              <>
                                <span>•</span>
                                <span>{transaction.paymentMethod}</span>
                              </>
                            )}
                            {transaction.subcategory && (
                              <>
                                <span>•</span>
                                <span>{transaction.subcategory}</span>
                              </>
                            )}
                          </div>
                          {transaction.notes && (
                            <p className="text-sm text-muted-foreground mt-1">{transaction.notes}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-lg font-bold" data-testid={`text-amount-${transaction.id}`}>
                            ${(transaction.amount / 100).toFixed(2)}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteTransactionMutation.mutate(transaction.id)}
                          data-testid={`button-delete-${transaction.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summary" className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Label>Select Month:</Label>
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-48"
              data-testid="input-select-month"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Category Breakdown - {format(new Date(selectedMonth + "-01"), "MMMM yyyy")}
              </CardTitle>
              <CardDescription>Spending by category</CardDescription>
            </CardHeader>
            <CardContent>
              {summaryLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading summary...</div>
              ) : monthlySummary.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No transactions for this month
                </div>
              ) : (
                <div className="space-y-4">
                  {monthlySummary.map((item: any) => (
                    <div key={item.category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getCategoryColor(item.category)}`} />
                          <span className="font-medium">{getCategoryLabel(item.category)}</span>
                          <Badge variant="secondary" className="text-xs">
                            {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
                          </Badge>
                        </div>
                        <span className="font-bold text-lg" data-testid={`summary-${item.category}`}>
                          ${(item.total / 100).toFixed(2)}
                        </span>
                      </div>
                      <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getCategoryColor(item.category)}`}
                          style={{
                            width: `${(item.total / currentMonthTotal) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-lg">Total</span>
                      <span className="font-bold text-2xl" data-testid="summary-total">
                        ${(currentMonthTotal / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
