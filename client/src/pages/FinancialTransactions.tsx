import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFinancialTransactionSchema, type FinancialTransaction } from "@shared/schema";
import { z } from "zod";
import { Plus, Wallet, TrendingDown, TrendingUp, Calendar, Edit, Trash2, DollarSign, PieChart } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const formSchema = insertFinancialTransactionSchema.omit({ userId: true });

const categories = [
  { value: "utilities", label: "Utilities", color: "bg-blue-500" },
  { value: "necessities", label: "Necessities", color: "bg-green-500" },
  { value: "entertainment", label: "Entertainment", color: "bg-purple-500" },
  { value: "food", label: "Food & Dining", color: "bg-orange-500" },
  { value: "transport", label: "Transportation", color: "bg-yellow-500" },
  { value: "healthcare", label: "Healthcare", color: "bg-red-500" },
  { value: "fitness", label: "Fitness & Wellness", color: "bg-teal-500" },
  { value: "savings", label: "Savings & Investment", color: "bg-indigo-500" },
  { value: "other", label: "Other", color: "bg-gray-500" },
];

const paymentMethods = [
  { value: "cash", label: "Cash" },
  { value: "debit_card", label: "Debit Card" },
  { value: "credit_card", label: "Credit Card" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "crypto", label: "Cryptocurrency" },
  { value: "other", label: "Other" },
];

export default function FinancialTransactions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<FinancialTransaction | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), "yyyy-MM"));
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      category: "necessities",
      subcategory: "",
      description: "",
      paymentMethod: "debit_card",
      date: new Date().toISOString().split('T')[0],
      notes: "",
    },
  });

  const { data: transactions = [], isLoading } = useQuery<FinancialTransaction[]>({
    queryKey: ['/api/users', user?.id, 'financial-transactions'],
    enabled: !!user?.id,
  });

  const { data: monthlySummary = [] } = useQuery<{ category: string; total: number; count: number }[]>({
    queryKey: ['/api/users', user?.id, 'financial-summary', selectedMonth],
    enabled: !!user?.id && !!selectedMonth,
  });

  const createTransaction = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      // Convert dollars to cents
      const dataInCents = { ...data, amount: Math.round(data.amount * 100) };
      return apiRequest('POST', `/api/users/${user?.id}/financial-transactions`, dataInCents);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'financial-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'financial-summary'] });
      setCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Transaction added",
        description: "Your financial transaction has been recorded.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add transaction.",
        variant: "destructive",
      });
    },
  });

  const updateTransaction = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<z.infer<typeof formSchema>> }) => {
      // Convert dollars to cents if amount is provided
      const dataInCents = data.amount ? { ...data, amount: Math.round(data.amount * 100) } : data;
      return apiRequest('PUT', `/api/users/${user?.id}/financial-transactions/${id}`, dataInCents);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'financial-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'financial-summary'] });
      setEditingTransaction(null);
      setCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Transaction updated",
        description: "Your transaction has been updated.",
      });
    },
  });

  const deleteTransaction = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/users/${user?.id}/financial-transactions/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'financial-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id, 'financial-summary'] });
      toast({
        title: "Transaction deleted",
        description: "Your transaction has been deleted.",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    if (editingTransaction) {
      updateTransaction.mutate({ id: editingTransaction.id, data });
    } else {
      createTransaction.mutate(data);
    }
  };

  const openEditDialog = (transaction: FinancialTransaction) => {
    setEditingTransaction(transaction);
    form.reset({
      amount: transaction.amount / 100, // Convert cents to dollars
      category: transaction.category,
      subcategory: transaction.subcategory || "",
      description: transaction.description,
      paymentMethod: transaction.paymentMethod || "debit_card",
      date: transaction.date,
      notes: transaction.notes || "",
    });
    setCreateDialogOpen(true);
  };

  const closeDialog = () => {
    setCreateDialogOpen(false);
    setEditingTransaction(null);
    form.reset();
  };

  const filteredTransactions = transactions.filter(t => {
    if (selectedCategory !== "all" && t.category !== selectedCategory) return false;
    const transactionMonth = format(new Date(t.date), "yyyy-MM");
    if (transactionMonth !== selectedMonth) return false;
    return true;
  });

  const totalSpending = filteredTransactions.reduce((sum, t) => sum + t.amount, 0);
  const transactionCount = filteredTransactions.length;

  const getCategoryLabel = (category: string) => {
    return categories.find(c => c.value === category)?.label || category;
  };

  const getCategoryColor = (category: string) => {
    return categories.find(c => c.value === category)?.color || "bg-gray-500";
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Wallet className="h-8 w-8 text-primary" />
              Financial Transactions
            </h1>
            <p className="text-muted-foreground mt-1">
              Track your spending and analyze financial patterns
            </p>
          </div>
          
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-transaction" onClick={() => { setEditingTransaction(null); form.reset(); }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Transaction
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingTransaction ? "Edit Transaction" : "Add Transaction"}</DialogTitle>
                <DialogDescription>
                  Record a financial transaction
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount ($)</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number" 
                              step="0.01" 
                              placeholder="0.00"
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-amount"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" data-testid="input-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., Grocery shopping at Whole Foods" data-testid="input-description" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="subcategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subcategory (Optional)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., Groceries" data-testid="input-subcategory" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Method</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value || undefined}>
                            <FormControl>
                              <SelectTrigger data-testid="select-payment-method">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {paymentMethods.map(method => (
                                <SelectItem key={method.value} value={method.value}>
                                  {method.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Additional details..." data-testid="textarea-notes" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={closeDialog}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createTransaction.isPending || updateTransaction.isPending} data-testid="button-submit-transaction">
                      {editingTransaction ? "Update" : "Add"} Transaction
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spending</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-spending">
                ${(totalSpending / 100).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                {format(new Date(selectedMonth), "MMMM yyyy")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Transactions</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-transaction-count">
                {transactionCount}
              </div>
              <p className="text-xs text-muted-foreground">
                This month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Per Transaction</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-avg-transaction">
                ${transactionCount > 0 ? ((totalSpending / transactionCount) / 100).toFixed(2) : "0.00"}
              </div>
              <p className="text-xs text-muted-foreground">
                Average amount
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Month</label>
              <Input 
                type="month" 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                data-testid="input-month-filter"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger data-testid="select-category-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="list" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="list">Transactions</TabsTrigger>
            <TabsTrigger value="summary">Category Summary</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>
                  All transactions for {format(new Date(selectedMonth), "MMMM yyyy")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading transactions...</div>
                ) : filteredTransactions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No transactions found. Add your first transaction to get started!
                  </div>
                ) : (
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-4">
                      {filteredTransactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                          data-testid={`transaction-${transaction.id}`}
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <div className={`w-2 h-12 rounded ${getCategoryColor(transaction.category)}`} />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold">{transaction.description}</h3>
                                <Badge variant="outline" className="text-xs">
                                  {getCategoryLabel(transaction.category)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(transaction.date), "MMM dd, yyyy")}
                                {transaction.subcategory && ` • ${transaction.subcategory}`}
                                {transaction.paymentMethod && ` • ${paymentMethods.find(m => m.value === transaction.paymentMethod)?.label}`}
                              </div>
                              {transaction.notes && (
                                <p className="text-sm text-muted-foreground mt-1">{transaction.notes}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold">
                                ${(transaction.amount / 100).toFixed(2)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => openEditDialog(transaction)}
                              data-testid={`button-edit-${transaction.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteTransaction.mutate(transaction.id)}
                              data-testid={`button-delete-${transaction.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="summary" className="mt-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  <CardTitle>Category Breakdown</CardTitle>
                </div>
                <CardDescription>
                  Spending by category for {format(new Date(selectedMonth), "MMMM yyyy")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {monthlySummary.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No spending data for this month
                  </div>
                ) : (
                  <div className="space-y-4">
                    {monthlySummary.map((summary) => {
                      const percentage = totalSpending > 0 ? (summary.total / totalSpending) * 100 : 0;
                      return (
                        <div key={summary.category} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded ${getCategoryColor(summary.category)}`} />
                              <span className="font-medium">{getCategoryLabel(summary.category)}</span>
                              <Badge variant="outline" className="text-xs">
                                {summary.count} {summary.count === 1 ? 'transaction' : 'transactions'}
                              </Badge>
                            </div>
                            <div className="text-right">
                              <div className="font-bold">${(summary.total / 100).toFixed(2)}</div>
                              <div className="text-xs text-muted-foreground">{percentage.toFixed(1)}%</div>
                            </div>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getCategoryColor(summary.category)}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
