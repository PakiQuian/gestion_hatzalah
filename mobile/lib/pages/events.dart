// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/data/models/event_model.dart';
import 'package:mobile/providers/event_provider.dart';
import 'package:mobile/providers/user_provider.dart';

class EventsPage extends StatefulWidget {
  const EventsPage({super.key});

  @override
  State<EventsPage> createState() => _EventsPageState();
}

class _EventsPageState extends State<EventsPage> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final userProvider = context.read<UserProvider>();
      final eventProvider = context.read<EventProvider>();
      eventProvider.setUserId(userProvider.user?.id);
      eventProvider.fetchEvents();
    });
  }

  @override
  Widget build(BuildContext context) {
    final eventProvider = context.watch<EventProvider>();
    final userId = context.read<UserProvider>().user?.id;

    return Scaffold(
      appBar: AppBar(title: const Text('Próximos Eventos')),
      body: RefreshIndicator(
        onRefresh: () => context.read<EventProvider>().refresh(),
        child: _buildBody(context, eventProvider, userId),
      ),
    );
  }

  Widget _buildBody(BuildContext context, EventProvider provider, int? userId) {
    if (provider.isLoading && provider.events.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }

    if (provider.error != null && provider.events.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.error_outline, size: 64, color: Colors.orange[400]),
              const SizedBox(height: 16),
              Text(
                provider.error!,
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.orange[700]),
              ),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: provider.fetchEvents,
                child: const Text('Reintentar'),
              ),
            ],
          ),
        ),
      );
    }

    if (provider.events.isEmpty) {
      return ListView(
        children: [
          SizedBox(
            height: MediaQuery.of(context).size.height * 0.6,
            child: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.event_busy, size: 64, color: Colors.grey[400]),
                  const SizedBox(height: 16),
                  Text(
                    'No hay eventos próximos',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Colors.grey[600],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: provider.events.length,
      itemBuilder: (context, index) =>
          _buildEventCard(context, provider.events[index], userId, provider),
    );
  }

  Widget _buildEventCard(
    BuildContext context,
    Event event,
    int? userId,
    EventProvider provider,
  ) {
    final isFull = event.isFull;
    final isSubscribed = userId != null && event.isUserSubscribed(userId);

    return Card(
      elevation: 3,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: InkWell(
        onTap: () => context.push('/events/${event.id}'),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header: nombre + badge lleno
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Text(
                      event.name,
                      style: const TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  if (isFull && !isSubscribed)
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.red,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Text(
                        'LLENO',
                        style: TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                          fontSize: 11,
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 10),

              // Fecha
              Row(
                children: [
                  const Icon(
                    Icons.calendar_today,
                    size: 15,
                    color: Colors.grey,
                  ),
                  const SizedBox(width: 6),
                  Text(
                    _formatDateTime(event.eventDateTime),
                    style: const TextStyle(color: Colors.grey),
                  ),
                ],
              ),

              // Ubicación
              if (event.location != null && event.location!.isNotEmpty) ...[
                const SizedBox(height: 4),
                Row(
                  children: [
                    const Icon(Icons.location_on, size: 15, color: Colors.grey),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        event.location!,
                        style: const TextStyle(color: Colors.grey),
                      ),
                    ),
                  ],
                ),
              ],

              const SizedBox(height: 10),

              // Cupos + botón
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  // Badge de cupos
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 5,
                    ),
                    decoration: BoxDecoration(
                      color: isFull ? Colors.red[50] : Colors.green[50],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: isFull ? Colors.red[200]! : Colors.green[200]!,
                      ),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.people,
                          size: 14,
                          color: isFull ? Colors.red[700] : Colors.green[700],
                        ),
                        const SizedBox(width: 4),
                        Text(
                          'Cupos: ${event.attendeeCount}/${event.maxParticipants}',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: isFull ? Colors.red[700] : Colors.green[700],
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Botón de acción
                  _buildActionButton(
                    context,
                    event,
                    isSubscribed,
                    isFull,
                    provider,
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildActionButton(
    BuildContext context,
    Event event,
    bool isSubscribed,
    bool isFull,
    EventProvider provider,
  ) {
    if (isSubscribed) {
      return OutlinedButton(
        style: OutlinedButton.styleFrom(
          foregroundColor: Colors.red,
          side: const BorderSide(color: Colors.red),
        ),
        onPressed: provider.isLoading
            ? null
            : () => provider.unsubscribe(event.id),
        child: const Text('Desuscribirme'),
      );
    }

    if (isFull) {
      return OutlinedButton(
        style: OutlinedButton.styleFrom(
          foregroundColor: Colors.grey,
          side: const BorderSide(color: Colors.grey),
        ),
        onPressed: null,
        child: const Text('Inscribirme'),
      );
    }

    return ElevatedButton(
      style: ElevatedButton.styleFrom(
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      onPressed: provider.isLoading ? null : () => provider.subscribe(event.id),
      child: const Text('Inscribirme'),
    );
  }

  String _formatDateTime(DateTime dt) {
    final local = dt.toLocal();
    final months = [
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
    final hour = local.hour.toString().padLeft(2, '0');
    final minute = local.minute.toString().padLeft(2, '0');
    return '${local.day} ${months[local.month - 1]} ${local.year}  $hour:$minute';
  }
}
