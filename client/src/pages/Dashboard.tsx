import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { BarChart3, TrendingUp, AlertCircle, CheckCircle2, Download } from "lucide-react";
import Plot from "react-plotly.js";
import { useMemo, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toast } from "sonner";

export default function Dashboard() {
  const { user } = useAuth();
  const metricas = trpc.dashboard.getMetricas.useQuery();
  const atividades = trpc.dashboard.getAtividadesRecentes.useQuery();
  const dashboardRef = useRef<HTMLDivElement>(null);

  const data = metricas.data;

  const exportToPDF = async () => {
    if (!dashboardRef.current) return;
    
    try {
      toast.loading("Gerando PDF...");
      
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 10;
      
      // Adicionar cabeçalho
      pdf.setFontSize(16);
      pdf.text("Dashboard de Indicadores", 10, 8);
      pdf.setFontSize(10);
      pdf.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, 10, 15);
      
      position = 20;
      
      // Adicionar imagem do dashboard
      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - 30;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Adicionar rodapé
      const pageCount = pdf.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.text(
          `Página ${i} de ${pageCount}`,
          pageWidth / 2,
          pageHeight - 5,
          { align: "center" }
        );
      }
      
      pdf.save(`dashboard-${new Date().toISOString().split("T")[0]}.pdf`);
      toast.success("PDF exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
      toast.error("Erro ao exportar PDF");
    }
  };

  // Gráfico de Pizza - Propostas por Status
  const pieData = useMemo(() => {
    if (!data) return [];
    return [{
      labels: ["0-25%", "25-50%", "50-75%", "75-100%"],
      values: [
        data.propostas.por_status["0-25%"],
        data.propostas.por_status["25-50%"],
        data.propostas.por_status["50-75%"],
        data.propostas.por_status["75-100%"],
      ],
      type: "pie",
      marker: {
        colors: ["#ef4444", "#f97316", "#eab308", "#22c55e"],
      },
    }];
  }, [data]);

  // Gráfico de Barras - Tempo Médio por Entidade
  const barData = useMemo(() => {
    if (!data) return [];
    return [{
      x: data.tempoMedioPorEntidade.map(e => e.entidade),
      y: data.tempoMedioPorEntidade.map(e => e.tempoMedio),
      type: "bar",
      marker: {
        color: "#3b82f6",
      },
    }];
  }, [data]);

  return (
    <DashboardLayout>
      <div className="space-y-6" ref={dashboardRef}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold">Dashboard de Indicadores</h1>
          </div>
          <Button
            onClick={exportToPDF}
            className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exportar PDF
          </Button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total de Propostas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.propostas.total || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Tarefas Concluídas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{data?.tarefas.concluidas || 0}</div>
              <p className="text-xs text-gray-500">Taxa: {data?.tarefas.taxaConclusao || 0}%</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Tarefas Paradas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{data?.tarefas.paradas || 0}</div>
              <p className="text-xs text-gray-500">&gt; 7 dias sem atualização</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total de Tarefas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.tarefas.total || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Propostas por Status</CardTitle>
            </CardHeader>
            <CardContent>
              {pieData.length > 0 && (
                <Plot
                  data={pieData}
                  layout={{
                    height: 400,
                    margin: { l: 0, r: 0, t: 0, b: 0 },
                    paper_bgcolor: "rgba(0,0,0,0)",
                    plot_bgcolor: "rgba(0,0,0,0)",
                  }}
                  config={{ responsive: true }}
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tempo Médio por Entidade (dias)</CardTitle>
            </CardHeader>
            <CardContent>
              {barData.length > 0 && (
                <Plot
                  data={barData}
                  layout={{
                    height: 400,
                    xaxis: { title: "Entidade" },
                    yaxis: { title: "Dias" },
                    margin: { l: 50, r: 20, t: 20, b: 60 },
                    paper_bgcolor: "rgba(0,0,0,0)",
                    plot_bgcolor: "rgba(0,0,0,0)",
                  }}
                  config={{ responsive: true }}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Atividades Recentes */}
        <Card>
          <CardHeader>
            <CardTitle>Atividades Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(atividades.data || []).slice(0, 5).map((ativ: any) => (
                <div key={ativ.id} className="flex items-start gap-3 pb-3 border-b last:border-b-0">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{ativ.acao}</p>
                    <p className="text-xs text-gray-600">
                      {ativ.usuarioNome} - {ativ.numeroProposta}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(ativ.dataHora).toLocaleString("pt-BR")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
