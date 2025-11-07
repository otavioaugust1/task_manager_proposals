import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Shield, User, Plus } from "lucide-react";

export default function AccessControl() {
  const { user } = useAuth();
  const [selectedRole, setSelectedRole] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ nome: "", email: "", role: "user" });

  const usuarios = trpc.usuarios.list.useQuery();
  const updateRole = trpc.usuarios.updateRole.useMutation({
    onSuccess: () => {
      toast.success("Permissão atualizada!");
      usuarios.refetch();
    },
  });

  if (user?.role !== "admin") {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="pt-6">
            <p className="text-red-600 font-semibold">Acesso Negado</p>
            <p className="text-gray-600 mt-2">Apenas administradores podem acessar esta página.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Controle de Acesso</h1>
        </div>

        <Card>
          <CardHeader className="flex justify-between items-center">
            <CardTitle>Gerenciar Operadores</CardTitle>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo Operador
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {showForm && (
              <div className="border rounded p-4 bg-gray-50 space-y-3">
                <h3 className="font-semibold">Criar Novo Operador</h3>
                <input
                  type="text"
                  placeholder="Nome completo"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full px-3 py-2 border rounded"
                />
                <input
                  type="email"
                  placeholder="Email (login)"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded"
                />
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 border rounded"
                >
                  <option value="user">Visualizador</option>
                  <option value="user">Operador</option>
                  <option value="admin">Administrador</option>
                </select>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      if (formData.nome && formData.email) {
                        toast.success("Operador criado! (TODO: Implementar via tRPC)");
                        setFormData({ nome: "", email: "", role: "user" });
                        setShowForm(false);
                        usuarios.refetch();
                      } else {
                        toast.error("Preencha todos os campos");
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Criar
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
            {usuarios.isLoading ? (
              <p className="text-center text-gray-500">Carregando usuários...</p>
            ) : usuarios.data && usuarios.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">Nome</th>
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-left py-3 px-4 font-semibold">Role</th>
                      <th className="text-left py-3 px-4 font-semibold">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.data.map((u) => (
                      <tr key={u.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">{u.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-gray-600">{u.email}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            u.role === "admin" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"
                          }`}>
                            {u.role === "admin" ? "Admin" : "Operador"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <Select defaultValue={u.role} onValueChange={(value) => {
                            updateRole.mutate({ userId: u.id, role: value as any });
                          }}>
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="user">Operador</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-500">Nenhum usuário encontrado</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
