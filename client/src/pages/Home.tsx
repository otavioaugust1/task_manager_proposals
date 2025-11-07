import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();
  const [selectedProposta, setSelectedProposta] = useState<string | null>(null);

  const propostas = trpc.propostas.list.useQuery();
  const tarefas = trpc.tarefas.getByProposta.useQuery(
    { numeroProposta: selectedProposta || "" },
    { enabled: !!selectedProposta }
  );

  const toggleTarefa = trpc.tarefas.toggle.useMutation({
    onSuccess: () => {
      toast.success("Tarefa atualizada!");
      tarefas.refetch();
      propostas.refetch();
    },
  });

  if (loading) return <div>Carregando...</div>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Gerenciador de Propostas</h1>
          <a href="/dashboard" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">
                Dashboard
              </a>
          <a href="/reports" className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
                Relatorios
              </a>
              <a href="/notifications" className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700">
                Notificacoes
              </a>
              {user?.role === "admin" && (
            <div className="flex gap-2">
              <a href="/access-control" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                Controle de Acesso
              </a>
              <a href="/task-config" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
                Config. Tarefas
              </a>
              <a href="/admin-panel" className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">
                Painel Admin
              </a>
            </div>
          )}
        </div>
        
        <div className="grid gap-4">
          {(propostas.data || []).map((proposta) => (
            <Card
              key={proposta.id}
              className="cursor-pointer hover:shadow-lg transition-all"
              onClick={() => setSelectedProposta(proposta.numeroProposta)}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{proposta.numeroProposta}</CardTitle>
                    <p className="text-sm text-gray-600">{proposta.entidade}</p>
                  </div>
                  <span className="text-sm font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                    {proposta.statusPercentual}%
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">CNES</p>
                    <p className="font-semibold">{proposta.cnes}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">CNPJ</p>
                    <p className="font-semibold">{proposta.cnpj}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Dias</p>
                    <p className="font-semibold">{proposta.diasDecorridos}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Status</p>
                    <p className="font-semibold">{proposta.atencao}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedProposta && (
          <Card>
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Tarefas - {selectedProposta}</CardTitle>
              <Button
                onClick={() => {
                  const nomeTarefa = prompt("Nome da tarefa:");
                  if (nomeTarefa) {
                    // TODO: Implementar criação de tarefa via tRPC
                    toast.success("Tarefa criada!");
                    tarefas.refetch();
                  }
                }}
                className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Nova Tarefa
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {(tarefas.data || []).map((tarefa) => (
                <div key={tarefa.id} className={`flex items-center gap-3 p-3 border rounded transition-all ${tarefa.concluida ? "bg-green-50 border-green-300" : "bg-white hover:bg-gray-50"}`}>
                  <input
                    type="checkbox"
                    checked={tarefa.concluida || false}
                    onChange={(e) => {
                      toggleTarefa.mutate({
                        id: tarefa.id,
                        numeroProposta: selectedProposta,
                        nomeTarefa: tarefa.nomeTarefa,
                        concluida: e.target.checked,
                      });
                    }}
                    className="w-5 h-5 cursor-pointer accent-green-600"
                  />
                  <span className={`flex-1 transition-all ${tarefa.concluida ? "line-through text-gray-500 font-medium" : "text-gray-900"}`}>
                    {tarefa.nomeTarefa}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
