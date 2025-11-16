import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../data/models/volunteer_model.dart';
import '../data/services/volunteer_service.dart';
import '../data/services/auth_service.dart';

class VolunteersDetailPage extends StatefulWidget {
  final String volunteerId;

  const VolunteersDetailPage({
    super.key,
    required this.volunteerId,
  });

  @override
  State<VolunteersDetailPage> createState() => _VolunteersDetailPageState();
}

class _VolunteersDetailPageState extends State<VolunteersDetailPage> {
  Volunteer? _volunteer;
  bool _isLoading = true;
  String? _error;

  final VolunteerService _volunteerService = VolunteerService(AuthService());

  @override
  void initState() {
    super.initState();
    _loadVolunteer();
  }

  Future<void> _loadVolunteer() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final id = int.parse(widget.volunteerId);
      final volunteer = await _volunteerService.getVolunteerById(id);

      if (mounted) {
        setState(() {
          _volunteer = volunteer;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Error al cargar el voluntario: ${e.toString()}';
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Detalle del Voluntario'),
        ),
        body: const Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    if (_error != null || _volunteer == null) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Detalle del Voluntario'),
        ),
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
                  _error ?? 'No se pudo cargar el voluntario',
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
      appBar: AppBar(
        title: const Text('Detalle del Voluntario'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildProfileCard(_volunteer!),
            const SizedBox(height: 16),
            _buildVolunteerInfoCard(_volunteer!),
            if (_volunteer!.user != null) ...[
              const SizedBox(height: 16),
              _buildUserInfoCard(_volunteer!),
            ],
            const SizedBox(height: 16),
            _buildSystemInfoCard(_volunteer!),
          ],
        ),
      ),
    );
  }

  Widget _buildProfileCard(Volunteer volunteer) {
    final user = volunteer.user;
    final fullName = user != null
        ? '${user.name} ${user.lastname}'
        : 'Voluntario #${volunteer.volunteerNumber}';
    final initials = user != null
        ? '${user.name[0]}${user.lastname[0]}'.toUpperCase()
        : volunteer.volunteerNumber[0].toUpperCase();

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            CircleAvatar(
              radius: 40,
              backgroundColor: Colors.indigo[100],
              child: Text(
                initials,
                style: TextStyle(
                  color: Colors.indigo[700],
                  fontWeight: FontWeight.bold,
                  fontSize: 32,
                ),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    fullName,
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  if (user != null) ...[
                    const SizedBox(height: 4),
                    Text(
                      user.mail,
                      style: TextStyle(
                        fontSize: 16,
                        color: Colors.grey[600],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildVolunteerInfoCard(Volunteer volunteer) {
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
                Icon(Icons.badge, color: Colors.indigo[700]),
                const SizedBox(width: 8),
                const Text(
                  'Información del Voluntario',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Número de Voluntario',
              volunteer.volunteerNumber,
              Icons.confirmation_number,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Fecha de Ingreso',
              _formatFullDate(volunteer.entryDate),
              Icons.calendar_today,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildUserInfoCard(Volunteer volunteer) {
    final user = volunteer.user!;
    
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
                Icon(Icons.person, color: Colors.blue[700]),
                const SizedBox(width: 8),
                const Text(
                  'Información del Usuario',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Nombre',
              user.name,
              Icons.person_outline,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Apellido',
              user.lastname,
              Icons.person_outline,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Email',
              user.mail,
              Icons.email,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSystemInfoCard(Volunteer volunteer) {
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
                Icon(Icons.info, color: Colors.grey[700]),
                const SizedBox(width: 8),
                const Text(
                  'Información del Sistema',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            if (volunteer.createdAt != null) ...[
              _buildInfoRow(
                'Creado el',
                _formatFullDate(volunteer.createdAt!),
                Icons.add_circle_outline,
              ),
              const SizedBox(height: 12),
            ],
            if (volunteer.updatedAt != null)
              _buildInfoRow(
                'Última Actualización',
                _formatFullDate(volunteer.updatedAt!),
                Icons.update,
              ),
          ],
        ),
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
                  color: Colors.grey[600],
                ),
              ),
              const SizedBox(height: 4),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  String _formatFullDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
  }
}

