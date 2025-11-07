import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Bell, Trash2, Plus } from "lucide-react";

export default function NotificationSettings() {
  const { user } = useAuth();
  const [selectedProposta, setSelectedProposta] = useState("");
  const [selectedTarefa, setSelectedTarefa] = useState("");
  const [diasParado, setDiasParado] = useState("");

  const propostas = trpc.propostas.list.useQuery();
  const tarefas = trpc.tarefas.getByProposta.useQuery(
    { numeroProposta: selectedProposta || "" },
    { enabled: !!selectedProposta }
  );
  const notificacoes = trpc.notificacoes.getByUser.useQuery();

  const createNotif = trpc.notificacoes.create.useMutation({
    onSuccess: () => {
      toast.success("Notificacao criada!");
      setSelectedProposta("");
      setSelectedTarefa("");
      setDiasParado("");
      notificacoes.refetch();
    },
  });

  const deleteNotif = trpc.notificacoes.delete.useMutation({
    onSuccess: () => {
      toast.success("Notificacao removida!");
      notificacoes.refetch();
    },
  });

  const checkOverdue = trpc.notificacoes.checkOverdue.useMutation({
    onSuccess: () => {
      toast.success("Verificacao realizada!");
    },
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Bell className="w-8 h-8 text-yellow-600" />
          <h1 className="text-3xl font-bold">Notificacoes</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Criar Notificacao</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Proposta</Label>
              <select
                value={selectedProposta}
                onChange={(e) => setSelectedProposta(e.target.value)}
                className="w-full border rounded px-3 py-2 mt-1"
              >
                <option value="">Selecione</option>
                {(propostas.data || []).map((p) => (
                  <option key={p.id} value={p.numeroProposta}>
                    {p.numeroProposta}
                  </option>
                ))}
              </select>
            </div>

            {selectedProposta && (
              <div>
                <Label>Tarefa</Label>
                <select
                  value={selectedTarefa}
                  onChange={(e) => setSelectedTarefa(e.target.value)}
                  className="w-full border rounded px-3 py-2 mt-1"
                >
                  <option value="">Selecione</option>
                  {(tarefas.data || []).map((t) => (
                    <option key={t.id} value={t.nomeTarefa}>
                      {t.nomeTarefa}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedTarefa && (
              <div>
                <Label>Dias</Label>
                <Input
                  type="number"
                  value={diasParado}
                  onChange={(e) => setDiasParado(e.target.value)}
                  min="1"
                />
              </div>
            )}

            <Button
              onClick={() => {
                if (!selectedProposta || !selectedTarefa || !diasParado) {
                  toast.error("Preencha todos!");
                  return;
                }
                createNotif.mutate({
                  numeroProposta: selectedProposta,
                  nomeTarefa: selectedTarefa,
                  diasParado: parseInt(diasParado),
                });
              }}
              disabled={createNotif.isPending}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Criar
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Minhas Notificacoes</CardTitle>
          </CardHeader>
          <CardContent>
            {notificacoes.isLoading ? (
              <p className="text-gray-500">Carregando...</p>
            ) : notificacoes.data && notificacoes.data.length > 0 ? (
              <div className="space-y-2">
                {notificacoes.data.map((n) => (
                  <div key={n.id} className="flex justify-between p-3 border rounded">
                    <div>
                      <p className="font-medium">{n.nomeTarefa}</p>
                      <p className="text-sm text-gray-600">{n.diasParado} dias</p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteNotif.mutate({ id: n.id })}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Nenhuma</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
