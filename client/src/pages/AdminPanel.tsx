import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Shield, Plus } from "lucide-react";

export default function AdminPanel() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    numeroProposta: "",
    data: new Date().toISOString().split("T")[0],
    entidade: "",
    cnes: "",
    cnpj: "",
    uf: "",
    municipio: "",
  });

  const propostas = trpc.propostas.list.useQuery();

  if (user?.role !== "admin") {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="pt-6">
            <p className="text-red-600 font-semibold">Acesso Negado</p>
            <p className="text-gray-600 mt-2">Apenas administradores podem acessar este painel.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-purple-600" />
          <h1 className="text-3xl font-bold">Painel de Administração</h1>
        </div>

        <Card>
          <CardHeader className="flex justify-between items-center">
            <CardTitle>Cadastrar Proposta Manualmente</CardTitle>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Nova Proposta
            </Button>
          </CardHeader>
          <CardContent>
            {showForm && (
              <div className="border rounded p-4 bg-gray-50 space-y-3 mb-4">
                <h3 className="font-semibold">Dados da Proposta</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Número da Proposta</Label>
                    <Input
                      value={formData.numeroProposta}
                      onChange={(e) => setFormData({ ...formData, numeroProposta: e.target.value })}
                      placeholder="Ex: 2024-001"
                    />
                  </div>
                  <div>
                    <Label>Data</Label>
                    <Input
                      type="date"
                      value={formData.data}
                      onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Entidade</Label>
                    <Input
                      value={formData.entidade}
                      onChange={(e) => setFormData({ ...formData, entidade: e.target.value })}
                      placeholder="Nome da entidade"
                    />
                  </div>
                  <div>
                    <Label>CNES</Label>
                    <Input
                      value={formData.cnes}
                      onChange={(e) => setFormData({ ...formData, cnes: e.target.value })}
                      placeholder="CNES"
                    />
                  </div>
                  <div>
                    <Label>CNPJ</Label>
                    <Input
                      value={formData.cnpj}
                      onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                      placeholder="CNPJ"
                    />
                  </div>
                  <div>
                    <Label>UF</Label>
                    <Input
                      value={formData.uf}
                      onChange={(e) => setFormData({ ...formData, uf: e.target.value })}
                      placeholder="Ex: SP"
                      maxLength={2}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label>Município</Label>
                    <Input
                      value={formData.municipio}
                      onChange={(e) => setFormData({ ...formData, municipio: e.target.value })}
                      placeholder="Nome do município"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      if (
                        formData.numeroProposta &&
                        formData.entidade &&
                        formData.cnes &&
                        formData.cnpj &&
                        formData.uf &&
                        formData.municipio
                      ) {
                        toast.success("Proposta criada com sucesso!");
                        setFormData({
                          numeroProposta: "",
                          data: new Date().toISOString().split("T")[0],
                          entidade: "",
                          cnes: "",
                          cnpj: "",
                          uf: "",
                          municipio: "",
                        });
                        setShowForm(false);
                        propostas.refetch();
                      } else {
                        toast.error("Preencha todos os campos obrigatórios");
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Criar Proposta
                  </Button>
                  <Button
                    onClick={() => setShowForm(false)}
                    variant="outline"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Propostas Cadastradas</CardTitle>
          </CardHeader>
          <CardContent>
            {propostas.isLoading ? (
              <p className="text-center text-gray-500">Carregando...</p>
            ) : propostas.data && propostas.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2">Número</th>
                      <th className="text-left py-2 px-2">Entidade</th>
                      <th className="text-left py-2 px-2">UF</th>
                      <th className="text-left py-2 px-2">Município</th>
                      <th className="text-left py-2 px-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {propostas.data.map((p) => (
                      <tr key={p.id} className="border-b hover:bg-gray-50">
                        <td className="py-2 px-2">{p.numeroProposta}</td>
                        <td className="py-2 px-2">{p.entidade}</td>
                        <td className="py-2 px-2">{p.uf}</td>
                        <td className="py-2 px-2">{p.municipio}</td>
                        <td className="py-2 px-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                            {p.statusPercentual}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-500">Nenhuma proposta cadastrada</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
