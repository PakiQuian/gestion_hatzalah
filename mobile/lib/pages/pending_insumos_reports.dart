import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../providers/reports_provider.dart';

class PendingInsumosReportsPage extends StatefulWidget {
  const PendingInsumosReportsPage({super.key});

  @override
  State<PendingInsumosReportsPage> createState() => _PendingInsumosReportsPageState();
}

class _PendingInsumosReportsPageState extends State<PendingInsumosReportsPage> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<ReportsProvider>().fetchPendingInsumosReports();
    });
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<ReportsProvider>();
    final reports = provider.pendingInsumosReports;

    return Scaffold(
      appBar: AppBar(title: const Text('Pendiente completar')),
      body: RefreshIndicator(
        onRefresh: () => provider.fetchPendingInsumosReports(forceRefresh: true),
        child: provider.isLoading && reports.isEmpty
            ? const Center(child: CircularProgressIndicator())
            : reports.isEmpty
                ? ListView(
                    children: const [
                      SizedBox(height: 120),
                      Icon(Icons.check_circle_outline, size: 64),
                      SizedBox(height: 12),
                      Center(child: Text('No hay pendientes de insumos')),
                    ],
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: reports.length,
                    itemBuilder: (context, index) {
                      final report = reports[index];
                      return Card(
                        child: ListTile(
                          title: Text(report.reportNumber ?? 'Reporte #${report.id}'),
                          subtitle: Text(report.mainComplaint ?? 'Sin motivo principal'),
                          trailing: const Icon(Icons.chevron_right),
                          onTap: () {
                            context.push('/reports/${report.id}/complete-insumos');
                          },
                        ),
                      );
                    },
                  ),
      ),
    );
  }
}
