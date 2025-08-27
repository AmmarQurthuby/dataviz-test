import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface DataChartProps {
  type: 'bar' | 'line' | 'pie' | 'doughnut';
  data: any[][];
  title?: string;
  height?: number;
}

interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    fill?: boolean;
  }[];
}

const DataChart: React.FC<DataChartProps> = ({ type, data, title, height = 400 }) => {
  // Process data for chart
  const processDataForChart = (): ChartData => {
    console.log(`🎨 DataChart processing data:`, data);

    if (!data || data.length < 2) {
      console.log(`❌ DataChart: Insufficient data (${data?.length || 0} rows)`);
      return {
        labels: [],
        datasets: []
      };
    }

    // Identify header row and data rows
    let headerRowIndex = 0;
    let headers = data[0];
    let dataRows = data.slice(1);

    // Check if first row contains only years/numbers (might be misplaced header)
    const firstRowHasOnlyYears = data[0].slice(1).every(cell => {
      const str = String(cell || '').trim();
      return str === '' || /^\d{4}$/.test(str) || /^20\d{2}$/.test(str);
    });

    // Check if second row contains years and first row contains actual data
    if (data.length > 1) {
      const secondRowHasYears = data[1].slice(1).every(cell => {
        const str = String(cell || '').trim();
        return str === '' || /^\d{4}$/.test(str) || /^20\d{2}$/.test(str);
      });

      // If first row has only years but second row has actual data, use first row as header
      if (firstRowHasOnlyYears && !secondRowHasYears) {
        console.log(`📋 Using row 0 as headers (contains only years)`);
        headers = data[0];
        dataRows = data.slice(1);
      }
      // If second row has years, it might be the header
      else if (secondRowHasYears && !firstRowHasOnlyYears) {
        console.log(`📋 Using row 1 as headers (row 0 seems to be data)`);
        headers = data[1];
        dataRows = [data[0], ...data.slice(2)];
      }
    }

    console.log(`📋 Final headers:`, headers);
    console.log(`📊 Final data rows (${dataRows.length}):`, dataRows);

    // Extract labels (first column - usually region names)
    // Exclude any row that looks like a header row (contains years)
    const filteredDataRows = dataRows.filter(row => {
      const firstCol = String(row[0] || '').trim();
      // Skip rows where first column looks like a header or contains years
      if (firstCol.toLowerCase().includes('tahun') ||
          firstCol.toLowerCase().includes('year') ||
          /^\d{4}$/.test(firstCol) ||
          firstCol === '') {
        console.log(`⚠️ Skipping potential header row: [${row.join(', ')}]`);
        return false;
      }
      return true;
    });

    const labels = filteredDataRows.map((row, index) => {
      const label = String(row[0] || `Row ${index + 1}`);
      return label.trim() || `Item ${index + 1}`;
    });

    console.log(`🏷️ DataChart labels (${labels.length}):`, labels);

    // Extract datasets (year columns)
    const datasets = [];
    const colors = [
      'rgba(30, 58, 138, 0.8)',   // BPS Navy
      'rgba(59, 130, 246, 0.8)',  // BPS Blue
      'rgba(16, 185, 129, 0.8)',  // Green
      'rgba(245, 158, 11, 0.8)',  // Orange
      'rgba(239, 68, 68, 0.8)',   // Red
      'rgba(139, 92, 246, 0.8)',  // Purple
      'rgba(236, 72, 153, 0.8)',  // Pink
      'rgba(34, 197, 94, 0.8)',   // Light Green
    ];

    // For each year column (starting from index 1)
    for (let i = 1; i < headers.length; i++) {
      const rawHeader = headers[i];
      let year = String(rawHeader || `Column ${i}`).trim();

      // Clean up the year label - remove any non-numeric characters except spaces and dashes
      if (year.match(/^\d{4}$/)) {
        // It's a pure year like "2011"
        year = year;
      } else if (year.includes('20') && year.length > 4) {
        // Extract year from text like "Data 2011" or "Tahun 2011"
        const yearMatch = year.match(/20\d{2}/);
        if (yearMatch) {
          year = yearMatch[0];
        }
      }

      console.log(`📅 DataChart year column ${i}: "${rawHeader}" → "${year}"`);

      const values = filteredDataRows.map((row, rowIndex) => {
        const rawValue = row[i];
        let value = parseFloat(String(rawValue || 0).replace(/[^\d.-]/g, ''));

        if (isNaN(value)) {
          console.log(`⚠️ DataChart: Invalid value at row ${rowIndex}, col ${i}: "${rawValue}" → 0`);
          value = 0;
        }

        return value;
      });

      console.log(`💹 DataChart values for "${year}" (${values.length} values):`, values);

      const colorIndex = (i - 1) % colors.length;

      if (type === 'bar' || type === 'line') {
        datasets.push({
          label: year,
          data: values,
          backgroundColor: type === 'bar' ? colors[colorIndex] : 'transparent',
          borderColor: colors[colorIndex],
          borderWidth: 2,
          fill: type === 'line' ? false : undefined,
        });
      } else if (type === 'pie' || type === 'doughnut') {
        // For pie/doughnut, we only use the first dataset
        if (i === 1) {
          datasets.push({
            label: year,
            data: values,
            backgroundColor: colors.slice(0, values.length),
            borderColor: colors.slice(0, values.length).map(color => color.replace('0.8', '1')),
            borderWidth: 1,
          });
        }
      }
    }

    console.log(`✅ DataChart final datasets:`, datasets.map(d => ({ label: d.label, dataPoints: d.data.length })));

    return {
      labels,
      datasets
    };
  };

  const chartData = processDataForChart();

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: {
            family: 'Inter',
            size: 12,
          },
          color: '#374151',
        },
      },
      title: {
        display: !!title,
        text: title,
        font: {
          family: 'Inter',
          size: 16,
          weight: 'bold',
        },
        color: '#1e3a8a',
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#1e3a8a',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || '';
            const value = context.parsed.y || context.parsed;
            return `${label}: ${value.toLocaleString()}`;
          }
        }
      },
    },
    scales: type === 'bar' || type === 'line' ? {
      x: {
        grid: {
          color: '#e5e7eb',
        },
        ticks: {
          font: {
            family: 'Inter',
            size: 11,
          },
          color: '#6b7280',
        },
      },
      y: {
        grid: {
          color: '#e5e7eb',
        },
        ticks: {
          font: {
            family: 'Inter',
            size: 11,
          },
          color: '#6b7280',
          callback: function(value: any) {
            return value.toLocaleString();
          }
        },
      },
    } : undefined,
  };

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return <Bar data={chartData} options={options} />;
      case 'line':
        return <Line data={chartData} options={options} />;
      case 'pie':
        return <Pie data={chartData} options={options} />;
      case 'doughnut':
        return <Doughnut data={chartData} options={options} />;
      default:
        return <Bar data={chartData} options={options} />;
    }
  };

  if (!data || data.length < 2) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="text-gray-400 text-4xl mb-2">📊</div>
          <p className="text-gray-500">Tidak ada data untuk ditampilkan</p>
          <p className="text-sm text-gray-400">Pastikan data telah dipilih dan diproses</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: `${height}px` }} className="w-full">
      {renderChart()}
    </div>
  );
};

export default DataChart;
