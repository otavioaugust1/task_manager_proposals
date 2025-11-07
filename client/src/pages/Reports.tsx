import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Download, FileText, BarChart3 } from "lucide-react";

export default function Reports() {
  const { user } = useAuth();
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [selectedEntidade, setSelectedEntidade] = useState("");

  const propostas = trpc.propostas.list.useQuery();
  const entidades = propostas.data ? Array.from(new Set(propostas.data.map(p => p.entidade).filter(Boolean))) : [];

  const handleDownloadCSV = async (tipo: string) => {
    try {
      const params = new URLSearchParams({
        tipo,
        dataInicio: dataInicio || "",
        dataFim: dataFim || "",
        entidade: selectedEntidade || "",
      });

      const response = await fetch(`/api/reports/download?${params}`, {
        method: "GET",
      });

      if (!response.ok) throw new Error("Erro ao baixar relatório");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio_${tipo}_${new Date().getTime()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Relatório baixado com sucesso!");
    } catch (error) {
      toast.error("Erro ao baixar relatório");
    }
  };

  const handleDownloadExcel = async (tipo: string) => {
    try {
      const params = new URLSearchParams({
        tipo,
        format: "excel",
        dataInicio: dataInicio || "",
        dataFim: dataFim || "",
        entidade: selectedEntidade || "",
      });

      const response = await fetch(`/api/reports/download?${params}`, {
        method: "GET",
      });

      if (!response.ok) throw new Error("Erro ao baixar relatório");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio_${tipo}_${new Date().getTime()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Relatório baixado com sucesso!");
    } catch (error) {
      toast.error("Erro ao baixar relatório");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-purple-600" />
          <h1 className="text-3xl font-bold">Relatórios</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Data Início</Label>
                <Input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                />
              </div>
              <div>
                <Label>Data Fim</Label>
                <Input
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                />
              </div>
              <div>
                <Label>Entidade</Label>
                <select
                  value={selectedEntidade}
                  onChange={(e) => setSelectedEntidade(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Todas</option>
                  {entidades.map((e) => (
                    <option key={e || ""} value={e || ""}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Relatório Geral
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-gray-600">Todas as propostas e tarefas</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleDownloadCSV("geral")}
                  className="bg-blue-600 hover:bg-blue-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </Button>
                <Button
                  onClick={() => handleDownloadExcel("geral")}
                  className="bg-green-600 hover:bg-green-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Excel
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Relatório por Entidade
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-gray-600">Agrupado por entidade</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleDownloadCSV("entidade")}
                  className="bg-blue-600 hover:bg-blue-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </Button>
                <Button
                  onClick={() => handleDownloadExcel("entidade")}
                  className="bg-green-600 hover:bg-green-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Excel
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Relatório de Tempo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-gray-600">Análise de tempo e atraso</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleDownloadCSV("tempo")}
                  className="bg-blue-600 hover:bg-blue-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </Button>
                <Button
                  onClick={() => handleDownloadExcel("tempo")}
                  className="bg-green-600 hover:bg-green-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Excel
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Relatório de Logs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-gray-600">Histórico de atividades</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleDownloadCSV("logs")}
                  className="bg-blue-600 hover:bg-blue-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </Button>
                <Button
                  onClick={() => handleDownloadExcel("logs")}
                  className="bg-green-600 hover:bg-green-700 flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
