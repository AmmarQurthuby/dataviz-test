import React, { useState } from 'react';
import { Download, Settings, Eye, EyeOff, FileSpreadsheet, FileText } from 'lucide-react';
import DataChart from './DataChart';
import { cn } from '@/lib/utils';
import { exportToExcel, exportToCSV, getDataStatistics } from './ExportUtils';

interface ChartDashboardProps {
  tables: Array<{
    id: string;
    name: string;
    years: number[];
    previewData: any[][];
  }>;
  selectedYears: number[];
}

const ChartDashboard: React.FC<ChartDashboardProps> = ({ tables, selectedYears }) => {
  const [selectedChartType, setSelectedChartType] = useState<'bar' | 'line' | 'pie' | 'doughnut'>('bar');
  const [visibleTables, setVisibleTables] = useState<Set<string>>(new Set(tables.map(t => t.id)));
  const [chartHeight, setChartHeight] = useState(400);

  const chartTypes = [
    { id: 'bar', name: 'Bar Chart', description: 'Bagus untuk perbandingan antar kategori' },
    { id: 'line', name: 'Line Chart', description: 'Ideal untuk tren waktu' },
    { id: 'pie', name: 'Pie Chart', description: 'Menampilkan proporsi data' },
    { id: 'doughnut', name: 'Doughnut Chart', description: 'Variasi pie chart yang lebih modern' },
  ];

  const toggleTableVisibility = (tableId: string) => {
    const newVisible = new Set(visibleTables);
    if (newVisible.has(tableId)) {
      newVisible.delete(tableId);
    } else {
      newVisible.add(tableId);
    }
    setVisibleTables(newVisible);
  };

  const exportChart = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    if (table) {
      const filename = `${table.name.replace(/[^a-zA-Z0-9]/g, '_')}_chart_${Date.now()}.png`;
      // Note: This would need chart.js canvas export functionality
      alert(`Export chart untuk ${table.name} akan segera tersedia!`);
    }
  };

  const handleExportData = (format: 'excel' | 'csv') => {
    try {
      const exportData = { tables, selectedYears };
      let filename = '';
      
      if (format === 'excel') {
        filename = exportToExcel(exportData);
      } else {
        filename = exportToCSV(exportData);
      }
      
      alert(`Data berhasil diexport ke ${filename}`);
    } catch (error) {
      console.error('Export error:', error);
      alert('Gagal mengexport data. Silakan coba lagi.');
    }
  };

  const getChartTitle = (tableName: string) => {
    return `${tableName} (${selectedYears.join(', ')})`;
  };

  const getDataSummary = (data: any[][]) => {
    if (!data || data.length < 2) return null;

    const headers = data[0];
    const rows = data.slice(1);
    
    const summary = {
      totalRegions: rows.length,
      totalYears: headers.length - 1,
      dataPoints: (headers.length - 1) * rows.length,
      averageValue: 0,
      maxValue: 0,
      minValue: Infinity,
    };

    let totalSum = 0;
    let validValues = 0;

    // Calculate statistics
    for (let i = 1; i < headers.length; i++) {
      for (let j = 0; j < rows.length; j++) {
        const value = parseFloat(String(rows[j][i] || 0));
        if (!isNaN(value)) {
          totalSum += value;
          validValues++;
          summary.maxValue = Math.max(summary.maxValue, value);
          summary.minValue = Math.min(summary.minValue, value);
        }
      }
    }

    summary.averageValue = validValues > 0 ? totalSum / validValues : 0;
    summary.minValue = summary.minValue === Infinity ? 0 : summary.minValue;

    return summary;
  };

  if (tables.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">📊</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">Belum Ada Data Dipilih</h3>
        <p className="text-gray-500">Pilih tabel dan tahun terlebih dahulu untuk melihat visualisasi</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Chart Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jenis Chart
              </label>
              <select
                value={selectedChartType}
                onChange={(e) => setSelectedChartType(e.target.value as any)}
                className="bps-select text-sm"
              >
                {chartTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tinggi Chart
              </label>
              <select
                value={chartHeight}
                onChange={(e) => setChartHeight(Number(e.target.value))}
                className="bps-select text-sm"
              >
                <option value={300}>Kecil (300px)</option>
                <option value={400}>Sedang (400px)</option>
                <option value={500}>Besar (500px)</option>
                <option value={600}>Sangat Besar (600px)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setVisibleTables(new Set(tables.map(t => t.id)))}
              className="bps-btn-secondary text-sm"
            >
              <Eye className="w-4 h-4 mr-1" />
              Tampilkan Semua
            </button>
            <button
              onClick={() => setVisibleTables(new Set())}
              className="bps-btn-secondary text-sm"
            >
              <EyeOff className="w-4 h-4 mr-1" />
              Sembunyikan Semua
            </button>
          </div>
        </div>

        {/* Export Controls */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Export Data:</span>
              <button
                onClick={() => handleExportData('excel')}
                className="bps-btn-secondary text-sm"
              >
                <FileSpreadsheet className="w-4 h-4 mr-1" />
                Excel
              </button>
              <button
                onClick={() => handleExportData('csv')}
                className="bps-btn-secondary text-sm"
              >
                <FileText className="w-4 h-4 mr-1" />
                CSV
              </button>
            </div>
            
            <div className="text-sm text-gray-500">
              {getDataStatistics({ tables, selectedYears }).totalDataPoints} data points
            </div>
          </div>
        </div>

        {/* Chart Type Description */}
        <div className="mt-3 p-3 bg-blue-50 rounded-md">
          <p className="text-sm text-blue-800">
            <strong>Tip:</strong> {chartTypes.find(t => t.id === selectedChartType)?.description}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {tables.map((table) => {
          const isVisible = visibleTables.has(table.id);
          const summary = getDataSummary(table.previewData);

          return (
            <div
              key={table.id}
              className={cn(
                "bg-white rounded-lg border border-gray-200 overflow-hidden transition-all duration-300",
                isVisible ? "opacity-100" : "opacity-50"
              )}
            >
              {/* Chart Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => toggleTableVisibility(table.id)}
                    className="p-1 rounded hover:bg-gray-100"
                  >
                    {isVisible ? (
                      <Eye className="w-4 h-4 text-gray-600" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{table.name}</h3>
                    <p className="text-xs text-gray-500">
                      {summary ? `${summary.totalRegions} wilayah, ${summary.totalYears} tahun` : 'Data tidak tersedia'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {summary && (
                    <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      Avg: {summary.averageValue.toFixed(2)}
                    </div>
                  )}
                  <button
                    onClick={() => exportChart(table.id)}
                    className="p-1 rounded hover:bg-gray-100 text-gray-600"
                    title="Export Chart"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chart Content */}
              {isVisible && (
                <div className="p-4">
                  <DataChart
                    type={selectedChartType}
                    data={table.previewData}
                    title={getChartTitle(table.name)}
                    height={chartHeight}
                  />
                  
                  {/* Data Summary */}
                  {summary && (
                    <div className="mt-4 grid grid-cols-3 gap-4 text-xs">
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="font-semibold text-gray-900">{summary.maxValue.toFixed(2)}</div>
                        <div className="text-gray-500">Maksimum</div>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="font-semibold text-gray-900">{summary.minValue.toFixed(2)}</div>
                        <div className="text-gray-500">Minimum</div>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="font-semibold text-gray-900">{summary.dataPoints}</div>
                        <div className="text-gray-500">Data Points</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Stats */}
      {tables.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Ringkasan Visualisasi</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{tables.length}</div>
              <div className="text-blue-800">Total Tabel</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{selectedYears.length}</div>
              <div className="text-green-800">Tahun Dipilih</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{visibleTables.size}</div>
              <div className="text-purple-800">Chart Aktif</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{selectedChartType.toUpperCase()}</div>
              <div className="text-orange-800">Jenis Chart</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChartDashboard;
