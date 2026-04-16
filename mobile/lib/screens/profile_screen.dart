import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/auth_service.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthService>();
    final user = auth.user;

    return Scaffold(
      appBar: AppBar(title: const Text('Profile', style: TextStyle(fontWeight: FontWeight.bold))),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          // Avatar
          Container(
            width: 80, height: 80,
            decoration: BoxDecoration(
              gradient: const LinearGradient(colors: [Color(0xFF6366F1), Color(0xFF06B6D4)]),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Center(child: Text(user?['first_name']?[0] ?? 'S', style: const TextStyle(fontSize: 32, fontWeight: FontWeight.bold, color: Colors.white))),
          ),
          const SizedBox(height: 16),
          Text('${user?['first_name'] ?? 'Student'} ${user?['last_name'] ?? ''}', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
          Text(user?['email'] ?? 'student@example.com', style: TextStyle(color: Colors.white.withValues(alpha: 0.5))),
          const SizedBox(height: 32),

          _menuItem(Icons.person_outline, 'Edit Profile', () {}),
          _menuItem(Icons.school_outlined, 'My Applications', () => Navigator.pushNamed(context, '/dashboard')),
          _menuItem(Icons.folder_outlined, 'My Documents', () {}),
          _menuItem(Icons.payment_outlined, 'Payment History', () {}),
          _menuItem(Icons.notifications_outlined, 'Notifications', () {}),
          _menuItem(Icons.help_outline, 'Help & Support', () {}),
          _menuItem(Icons.info_outline, 'About', () {}),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: () {
                auth.logout();
                Navigator.pushReplacementNamed(context, '/login');
              },
              icon: const Icon(Icons.logout, color: Colors.red),
              label: const Text('Logout', style: TextStyle(color: Colors.red)),
              style: OutlinedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 14),
                side: const BorderSide(color: Colors.red),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ),
        ]),
      ),
    );
  }

  Widget _menuItem(IconData icon, String label, VoidCallback onTap) => Container(
    margin: const EdgeInsets.only(bottom: 4),
    child: ListTile(
      leading: Icon(icon, color: const Color(0xFF6366F1)),
      title: Text(label, style: const TextStyle(fontSize: 14)),
      trailing: Icon(Icons.chevron_right, color: Colors.white.withValues(alpha: 0.3)),
      onTap: onTap,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    ),
  );
}
