// Export utilities for reports data
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) {
    throw new Error("No data to export");
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle null/undefined values
        if (value === null || value === undefined) return '';
        // Handle arrays and objects
        if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
        // Handle strings with commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  downloadFile(csvContent, filename, 'text/csv');
};

export const exportToJSON = (data: any, filename: string) => {
  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, filename, 'application/json');
};

export const exportToPDF = (data: any[], filename: string, title: string = 'Report') => {
  if (!data || data.length === 0) {
    throw new Error("No data to export");
  }

  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(16);
  doc.text(title, 14, 15);
  
  // Add timestamp
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 25);
  
  // Prepare table data
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(header => {
    const value = row[header];
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }));
  
  // Add table
  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 35,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [66, 139, 202] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });
  
  doc.save(filename);
};

export const exportToExcel = (data: any[], filename: string, sheetName: string = 'Sheet1') => {
  if (!data || data.length === 0) {
    throw new Error("No data to export");
  }

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  
  // Auto-size columns
  const colWidths = Object.keys(data[0]).map(key => {
    const maxLength = Math.max(
      key.length,
      ...data.map(row => String(row[key] || '').length)
    );
    return { wch: Math.min(maxLength + 2, 30) };
  });
  worksheet['!cols'] = colWidths;
  
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filename);
};

export const exportChartAsPNG = async (chartRef: HTMLElement, filename: string) => {
  try {
    // Use html2canvas for chart export
    const html2canvas = await import('html2canvas');
    const canvas = await html2canvas.default(chartRef, {
      backgroundColor: null,
      scale: 2,
      logging: false,
      useCORS: true
    });
    
    // Convert to blob and download
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    }, 'image/png');
  } catch (error) {
    console.error('Error exporting chart:', error);
    throw new Error('Failed to export chart as image');
  }
};

export const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const formatDataForExport = (data: any[], type: string) => {
  if (!data || data.length === 0) return [];

  switch (type) {
    case 'users':
      return data.map(user => ({
        id: user.id,
        full_name: user.full_name || 'N/A',
        email: user.email || 'N/A',
        experience_level: user.experience_level || 'N/A',
        garden_zones: user.garden_zones || 0,
        total_plants: user.total_plants || 0,
        created_at: user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'
      }));

    case 'garden_zones':
      return data.map(zone => ({
        id: zone.id,
        name: zone.name,
        owner: zone.user_profile?.full_name || 'Unknown',
        status: zone.status,
        plants_count: zone.plants_count || 0,
        temperature: zone.temperature ? `${zone.temperature}°C` : 'N/A',
        humidity: zone.humidity ? `${zone.humidity}%` : 'N/A',
        soil_moisture: zone.soil_moisture ? `${zone.soil_moisture}%` : 'N/A',
        light_hours: zone.light_hours || 'N/A',
        last_watered: zone.last_watered ? new Date(zone.last_watered).toLocaleDateString() : 'Never',
        created_at: new Date(zone.created_at).toLocaleDateString()
      }));

    case 'plants':
      return data.map(plant => ({
        id: plant.id,
        plant_name: plant.plant_name,
        scientific_name: plant.scientific_name || 'N/A',
        care_difficulty: plant.care_difficulty || 'N/A',
        watering_frequency: plant.watering_frequency || 'N/A',
        light_requirements: plant.light_requirements || 'N/A',
        soil_type: plant.soil_type || 'N/A',
        growth_rate: plant.growth_rate || 'N/A',
        max_height: plant.max_height || 'N/A',
        temperature_range: plant.temperature_range ? JSON.stringify(plant.temperature_range) : 'N/A',
        humidity_range: plant.humidity_range ? JSON.stringify(plant.humidity_range) : 'N/A',
        care_tips: plant.care_tips ? plant.care_tips.join('; ') : 'N/A',
        common_issues: plant.common_issues ? plant.common_issues.join('; ') : 'N/A',
        created_at: new Date(plant.created_at).toLocaleDateString()
      }));

    case 'ar_scans':
      return data.map(scan => ({
        id: scan.id,
        detected_plant_name: scan.detected_plant_name || 'Unknown',
        confidence_score: scan.confidence_score || 'N/A',
        user_id: scan.user_id,
        location_data: scan.location_data ? JSON.stringify(scan.location_data) : 'N/A',
        environmental_data: scan.environmental_data ? JSON.stringify(scan.environmental_data) : 'N/A',
        recommendations: scan.recommendations ? scan.recommendations.join('; ') : 'N/A',
        created_at: new Date(scan.created_at).toLocaleDateString()
      }));

    default:
      return data;
  }
};