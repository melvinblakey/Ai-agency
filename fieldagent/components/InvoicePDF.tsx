'use client'

import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'
import { Invoice, BrandProfile } from '@/types'

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10, color: '#1f2937' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  logo: { width: 80, height: 40, objectFit: 'contain' },
  businessName: { fontSize: 18, fontFamily: 'Helvetica-Bold' },
  businessInfo: { fontSize: 9, color: '#6b7280', marginTop: 2 },
  invoiceTitle: { fontSize: 24, fontFamily: 'Helvetica-Bold', textAlign: 'right' },
  invoiceMeta: { fontSize: 9, color: '#6b7280', textAlign: 'right', marginTop: 4 },
  billTo: { marginBottom: 24 },
  sectionLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  customerName: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  customerInfo: { fontSize: 10, color: '#374151', marginTop: 2 },
  table: { marginTop: 8 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f3f4f6', padding: '8 6', borderRadius: 4 },
  tableHeaderText: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#374151' },
  tableRow: { flexDirection: 'row', padding: '6 6', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  descCol: { flex: 3 },
  numCol: { flex: 1, textAlign: 'right' },
  totalsSection: { marginTop: 16, alignItems: 'flex-end' },
  totalRow: { flexDirection: 'row', width: 200, justifyContent: 'space-between', marginTop: 4 },
  totalLabel: { fontSize: 10, color: '#6b7280' },
  totalValue: { fontSize: 10 },
  grandTotalRow: { flexDirection: 'row', width: 200, justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#1f2937' },
  grandTotalLabel: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  grandTotalValue: { fontSize: 12, fontFamily: 'Helvetica-Bold' },
  footer: { position: 'absolute', bottom: 32, left: 40, right: 40 },
  footerLine: { borderTopWidth: 1, borderTopColor: '#e5e7eb', paddingTop: 8 },
  footerText: { fontSize: 9, color: '#9ca3af', textAlign: 'center' },
  badge: { marginTop: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 9, fontFamily: 'Helvetica-Bold' },
})

const statusColors: Record<string, string> = {
  paid: '#dcfce7',
  unpaid: '#fef9c3',
  overdue: '#fee2e2',
}

interface InvoicePDFProps {
  invoice: Invoice
  brand: BrandProfile
}

export function InvoicePDF({ invoice, brand }: InvoicePDFProps) {
  const fmt = (n: number) => `$${n.toFixed(2)}`

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            {brand.logo_url ? (
              <Image src={brand.logo_url} style={styles.logo} />
            ) : (
              <Text style={styles.businessName}>{brand.name}</Text>
            )}
            <Text style={styles.businessInfo}>{brand.phone}</Text>
            <Text style={styles.businessInfo}>{brand.service_area}</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceMeta}>#{invoice.invoice_number}</Text>
            <Text style={styles.invoiceMeta}>Date: {new Date(invoice.created_at).toLocaleDateString()}</Text>
            <Text style={styles.invoiceMeta}>Due: {new Date(invoice.due_date).toLocaleDateString()}</Text>
            <View style={[styles.badge, { backgroundColor: statusColors[invoice.status] || '#f3f4f6' }]}>
              <Text style={styles.badgeText}>{invoice.status.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Bill To */}
        <View style={styles.billTo}>
          <Text style={styles.sectionLabel}>Bill To</Text>
          <Text style={styles.customerName}>{invoice.customer?.name}</Text>
          <Text style={styles.customerInfo}>{invoice.customer?.phone}</Text>
          <Text style={styles.customerInfo}>{invoice.customer?.address}</Text>
        </View>

        {/* Line Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.descCol]}>Description</Text>
            <Text style={[styles.tableHeaderText, styles.numCol]}>Qty</Text>
            <Text style={[styles.tableHeaderText, styles.numCol]}>Unit Price</Text>
            <Text style={[styles.tableHeaderText, styles.numCol]}>Total</Text>
          </View>
          {invoice.line_items.map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.descCol}>{item.description}</Text>
              <Text style={styles.numCol}>{item.quantity} {item.unit}</Text>
              <Text style={styles.numCol}>{fmt(item.unit_price)}</Text>
              <Text style={styles.numCol}>{fmt(item.total)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{fmt(invoice.total)}</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Total Due</Text>
            <Text style={styles.grandTotalValue}>{fmt(invoice.total)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLine}>
            <Text style={styles.footerText}>
              Thank you for your business! — {brand.name} · {brand.phone}
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  )
}
