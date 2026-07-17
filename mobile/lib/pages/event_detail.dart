// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';

// Project imports:
import '../data/models/event_model.dart';
import '../data/services/auth_service.dart';
import '../data/services/event_service.dart';

class EventDetailPage extends StatefulWidget {
  final String eventId;
  const EventDetailPage({super.key, required this.eventId});

  @override
  State<EventDetailPage> createState() => _EventDetailPageState();
}

class _EventDetailPageState extends State<EventDetailPage> {
  Event? _event;
  bool _isLoading = true;
  String? _error;
  final EventService _eventService = EventService(AuthService());

  @override
  void initState() {
    super.initState();
    _loadEvent();
  }

  Future<void> _loadEvent() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });
    try {
      final id = int.parse(widget.eventId);
      final event = await _eventService.getEventById(id);
      if (mounted) {
        setState(() {
          _event = event;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Error al cargar el evento: ${e.toString()}';
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(title: const Text('Detalle del Evento')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    if (_error != null || _event == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Detalle del Evento')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(32.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
                const SizedBox(height: 16),
                Text(
                  'Error',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.red[700],
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  _error ?? 'No se pudo cargar el evento',
                  style: TextStyle(color: Colors.red[600]),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 24),
                ElevatedButton.icon(
                  onPressed: () {
                    context.pop();
                  },
                  icon: const Icon(Icons.arrow_back),
                  label: const Text('Volver'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Detalle del Evento')),
      body: RefreshIndicator(
        onRefresh: _loadEvent,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildHeaderCard(_event!),
              const SizedBox(height: 16),
              _buildInfoCard(_event!),
              const SizedBox(height: 16),
              _buildLocationCard(_event!),
              const SizedBox(height: 16),
              _buildAttendeesCard(_event!),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHeaderCard(Event event) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.event,
                  color: Theme.of(context).colorScheme.primary,
                  size: 32,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    event.name,
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                if (event.eventTypeName != null &&
                    event.eventTypeName!.isNotEmpty)
                  _buildChip(
                    event.eventTypeName!,
                    Theme.of(context).colorScheme.primaryContainer,
                    Theme.of(context).colorScheme.onPrimaryContainer,
                  ),
                if (event.isMandatory)
                  _buildChip(
                    'Obligatorio',
                    Colors.orange[100]!,
                    Colors.orange[900]!,
                  ),
                _buildChip(
                  'Cupos: ${event.attendeeCount}/${event.maxParticipants}',
                  event.isFull ? Colors.red[50]! : Colors.green[50]!,
                  event.isFull ? Colors.red[700]! : Colors.green[700]!,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoCard(Event event) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildCardHeader('Información general', Icons.info_outline),
            const Divider(height: 24),
            _buildInfoRow(
              'Fecha y hora',
              _formatDateTime(event.eventDateTime),
              Icons.calendar_today,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Tipo de evento',
              event.eventTypeName ?? 'Sin especificar',
              Icons.category,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Cupo máximo',
              '${event.maxParticipants}',
              Icons.groups,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Obligatorio',
              event.isMandatory ? 'Sí' : 'No',
              Icons.flag,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Ubicación',
              (event.location != null && event.location!.isNotEmpty)
                  ? event.location!
                  : 'Sin especificar',
              Icons.location_on,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLocationCard(Event event) {
    String label;
    String name;
    String? address;

    if (event.institutionLocationFK != null) {
      label = 'Institución asociada';
      name =
          event.institutionLocation?.name ??
          'Institución #${event.institutionLocationFK}';
      address = event.institutionLocation?.address;
    } else if (event.headquarterLocationFK != null) {
      label = 'Sede asociada';
      name =
          event.headquarterLocation?.name ??
          'Sede #${event.headquarterLocationFK}';
      address = event.headquarterLocation?.address;
    } else {
      label = 'Ubicación institucional';
      name = 'Sin ubicación institucional';
      address = null;
    }

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildCardHeader('Ubicación institucional', Icons.apartment),
            const Divider(height: 24),
            _buildInfoRow(label, name, Icons.business),
            if (address != null && address.isNotEmpty) ...[
              const SizedBox(height: 12),
              _buildInfoRow('Dirección', address, Icons.map),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildAttendeesCard(Event event) {
    final ratio = event.maxParticipants > 0
        ? (event.attendeeCount / event.maxParticipants).clamp(0.0, 1.0)
        : 0.0;

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildCardHeader('Inscriptos', Icons.people),
            const Divider(height: 24),
            Text(
              '${event.attendeeCount} de ${event.maxParticipants} cupos ocupados',
              style: const TextStyle(fontSize: 16),
            ),
            const SizedBox(height: 12),
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: LinearProgressIndicator(
                value: ratio,
                minHeight: 10,
                backgroundColor: Colors.grey[200],
                color: event.isFull
                    ? Colors.red[400]
                    : Theme.of(context).colorScheme.primary,
              ),
            ),
            if (event.attendeeCount == 0) ...[
              const SizedBox(height: 12),
              Text(
                'Todavía no hay nadie inscripto en este evento.',
                style: TextStyle(color: Colors.grey[600]),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildCardHeader(String title, IconData icon) {
    return Row(
      children: [
        Icon(icon, color: Theme.of(context).colorScheme.primary, size: 28),
        const SizedBox(width: 8),
        Text(
          title,
          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
      ],
    );
  }

  Widget _buildChip(String text, Color background, Color foreground) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        text,
        style: TextStyle(fontWeight: FontWeight.w600, color: foreground),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value, IconData icon) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: Colors.grey[600]),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: Colors.grey[700],
                ),
              ),
              const SizedBox(height: 4),
              Text(value, style: const TextStyle(fontSize: 16)),
            ],
          ),
        ),
      ],
    );
  }

  String _formatDateTime(DateTime dateTime) {
    final local = dateTime.toLocal();
    const months = [
      'ene',
      'feb',
      'mar',
      'abr',
      'may',
      'jun',
      'jul',
      'ago',
      'sep',
      'oct',
      'nov',
      'dic',
    ];
    final hh = local.hour.toString().padLeft(2, '0');
    final mm = local.minute.toString().padLeft(2, '0');
    return '${local.day} ${months[local.month - 1]} ${local.year}  $hh:$mm';
  }
}
