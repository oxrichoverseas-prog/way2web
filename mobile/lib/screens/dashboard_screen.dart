import 'package:flutter/material.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard', style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [IconButton(icon: const Icon(Icons.notifications_outlined), onPressed: () {})],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          // Stats
          Row(children: [
            _statCard('Universities', '4', Icons.school, const Color(0xFF6366F1)),
            const SizedBox(width: 12),
            _statCard('Applications', '2', Icons.description, const Color(0xFF06B6D4)),
          ]),
          const SizedBox(height: 12),
          Row(children: [
            _statCard('Documents', '8', Icons.folder, const Color(0xFFA855F7)),
            const SizedBox(width: 12),
            _statCard('Payments', '\$250', Icons.payment, const Color(0xFFF59E0B)),
          ]),
          const SizedBox(height: 24),

          // Applications
          const Text('My Applications', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          _appCard('W2V-2026-000001', 'Submitted', '3 universities', '\$235', Colors.green),
          _appCard('W2V-2026-000002', 'Draft', '2 universities', '\$160', Colors.amber),
          const SizedBox(height: 24),

          // Documents
          const Text('Recent Documents', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          _docCard('Passport.pdf', 'Verified', '2.4 MB', Colors.green),
          _docCard('Degree Certificate.pdf', 'Pending', '1.8 MB', Colors.amber),
          _docCard('Transcript.pdf', 'Verified', '3.1 MB', Colors.green),
          const SizedBox(height: 24),

          // Quick Actions
          const Text('Quick Actions', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          Row(children: [
            _actionButton(context, 'Browse', Icons.search, '/universities'),
            const SizedBox(width: 12),
            _actionButton(context, 'Cart', Icons.shopping_cart, '/cart'),
            const SizedBox(width: 12),
            _actionButton(context, 'Apply', Icons.edit, '/application-form'),
            const SizedBox(width: 12),
            _actionButton(context, 'Profile', Icons.person, '/profile'),
          ]),
          const SizedBox(height: 24),
        ]),
      ),
    );
  }

  Widget _statCard(String label, String value, IconData icon, Color color) => Expanded(
    child: Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: const Color(0xFF1E293B), borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.white.withValues(alpha: 0.05))),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Icon(icon, color: color, size: 24),
        const SizedBox(height: 12),
        Text(value, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
        Text(label, style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
      ]),
    ),
  );

  Widget _appCard(String id, String status, String unis, String fee, Color color) => Card(
    margin: const EdgeInsets.only(bottom: 8),
    child: ListTile(
      leading: Container(width: 40, height: 40, decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(10)), child: Icon(Icons.description, color: color, size: 20)),
      title: Text(id, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13, fontFamily: 'monospace')),
      subtitle: Text('$unis • $fee', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
      trailing: Container(padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4), decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(20)), child: Text(status, style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w600))),
    ),
  );

  Widget _docCard(String name, String status, String size, Color color) => Card(
    margin: const EdgeInsets.only(bottom: 8),
    child: ListTile(
      leading: Container(width: 40, height: 40, decoration: BoxDecoration(color: const Color(0xFF6366F1).withValues(alpha: 0.1), borderRadius: BorderRadius.circular(10)), child: const Icon(Icons.insert_drive_file, color: Color(0xFF6366F1), size: 20)),
      title: Text(name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
      subtitle: Text(size, style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
      trailing: Container(padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4), decoration: BoxDecoration(color: color.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(20)), child: Text(status, style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w600))),
    ),
  );

  Widget _actionButton(BuildContext context, String label, IconData icon, String route) => Expanded(
    child: GestureDetector(
      onTap: () => Navigator.pushNamed(context, route),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(color: const Color(0xFF1E293B), borderRadius: BorderRadius.circular(12), border: Border.all(color: Colors.white.withValues(alpha: 0.05))),
        child: Column(children: [Icon(icon, color: const Color(0xFF6366F1), size: 24), const SizedBox(height: 4), Text(label, style: const TextStyle(fontSize: 11))]),
      ),
    ),
  );
}
