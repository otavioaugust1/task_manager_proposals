import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Settings, Plus, Trash2 } from "lucide-react";

export default function TaskConfig() {
  const { user } = useAuth();
  const [selectedProposta, setSelectedProposta] = useState("");
  const [tarefaOrigem, setTarefaOrigem] = useState("");
  const [tarefaDestino, setTarefaDestino] = useState("");
  const [diasPrazo, setDiasPrazo] = useState("");

  const propostas = trpc.propostas.list.useQuery();
  const prazos = trpc.prazos.getByProposta.useQuery(
    { numeroProposta: selectedProposta || "" },
    { enabled: !!selectedProposta }
  );

  const createPrazo = trpc.prazos.create.useMutation({
    onSuccess: () => {
      toast.success("Prazo criado com sucesso!");
      setTarefaOrigem("");
      setTarefaDestino("");
      setDiasPrazo("");
      prazos.refetch();
    },
  });

  const deletePrazo = trpc.prazos.delete.useMutation({
    onSuccess: () => {
      toast.success("Prazo removido!");
      prazos.refetch();
    },
  });

  if (user?.role !== "admin") {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="pt-6">
            <p className="text-red-600 font-semibold">Acesso Negado</p>
            <p className="text-gray-600 mt-2">Apenas administradores podem configurar tarefas.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Settings className="w-8 h-8 text-green-600" />
          <h1 className="text-3xl font-bold">Configuração de Tarefas</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Definir Prazos entre Tarefas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Selecione a Proposta</Label>
              <select
                value={selectedProposta}
                onChange={(e) => setSelectedProposta(e.target.value)}
                className="w-full border rounded px-3 py-2 mt-1"
              >
                <option value="">-- Selecione uma proposta --</option>
                {(propostas.data || []).map((p) => (
                  <option key={p.id} value={p.numeroProposta}>
                    {p.numeroProposta} - {p.entidade}
                  </option>
                ))}
              </select>
            </div>

            {selectedProposta && (
              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold">Novo Prazo</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Tarefa Origem</Label>
                    <Input
                      placeholder="Ex: Tarefa 1"
                      value={tarefaOrigem}
                      onChange={(e) => setTarefaOrigem(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Tarefa Destino</Label>
                    <Input
                      placeholder="Ex: Tarefa 2"
                      value={tarefaDestino}
                      onChange={(e) => setTarefaDestino(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Dias de Prazo</Label>
                    <Input
                      type="number"
                      placeholder="Ex: 7"
                      value={diasPrazo}
                      onChange={(e) => setDiasPrazo(e.target.value)}
                    />
                  </div>
                </div>
                <Button
                  onClick={() => {
                    if (!tarefaOrigem || !tarefaDestino || !diasPrazo) {
                      toast.error("Preencha todos os campos!");
                      return;
                    }
                    createPrazo.mutate({
                      numeroProposta: selectedProposta,
                      tarefaOrigem,
                      tarefaDestino,
                      diasPrazo: parseInt(diasPrazo),
                    });
                  }}
                  disabled={createPrazo.isPending}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Prazo
                </Button>

                {prazos.data && prazos.data.length > 0 && (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Prazos Configurados</h3>
                    <div className="space-y-2">
                      {prazos.data.map((p) => (
                        <div key={p.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">{p.tarefaOrigem} → {p.tarefaDestino}</p>
                            <p className="text-sm text-gray-600">{p.diasPrazo} dias</p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deletePrazo.mutate({ id: p.id })}
                            disabled={deletePrazo.isPending}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
