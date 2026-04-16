import 'package:flutter/material.dart';

class UniversityDetailScreen extends StatelessWidget {
  const UniversityDetailScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('University Details')),
      body: SingleChildScrollView(
        child: Column(children: [
          Container(
            height: 200,
            decoration: BoxDecoration(
              gradient: LinearGradient(colors: [const Color(0xFF6366F1).withValues(alpha: 0.3), const Color(0xFF06B6D4).withValues(alpha: 0.2)]),
            ),
            child: Center(
              child: Container(
                width: 80, height: 80,
                decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(20)),
                child: const Center(child: Text('H', style: TextStyle(fontSize: 36, fontWeight: FontWeight.bold, color: Colors.white))),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text('Harvard University', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text('Cambridge, United States', style: TextStyle(color: Colors.white.withValues(alpha: 0.5))),
              const SizedBox(height: 16),
              Row(children: [
                _chip('#1 QS Ranking'), _chip('Private'), _chip('Est. 1636'),
              ]),
              const SizedBox(height: 24),
              const Text('Overview', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Text(
                'Harvard University is a private Ivy League research university in Cambridge, Massachusetts. Founded in 1636, it is the oldest institution of higher learning in the United States.',
                style: TextStyle(color: Colors.white.withValues(alpha: 0.7), height: 1.6),
              ),
              const SizedBox(height: 24),
              const Text('Courses', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              _courseCard('Computer Science', 'Bachelors', '4 years', '\$49,653/yr'),
              _courseCard('MBA', 'Masters', '2 years', '\$54,269/yr'),
              _courseCard('Data Science', 'Masters', '2 years', '\$51,961/yr'),
              const SizedBox(height: 24),
              const Text('Fee Structure', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              _feeRow('Application Fee', '\$75'),
              _feeRow('Tuition (min)', '\$49,653/yr'),
              _feeRow('Tuition (max)', '\$54,269/yr'),
              const SizedBox(height: 24),
              const Text('Required Documents', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Wrap(spacing: 8, runSpacing: 8, children: [
                _docChip('📄 Passport'), _docChip('📜 Transcripts'), _docChip('🎓 Certificates'),
                _docChip('📝 SOP'), _docChip('💌 Recommendation Letters'),
              ]),
              const SizedBox(height: 80),
            ]),
          ),
        ]),
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(color: const Color(0xFF0A0F1E), border: Border(top: BorderSide(color: Colors.white.withValues(alpha: 0.05)))),
        child: ElevatedButton(
          onPressed: () {},
          child: const Text('Add to Cart - \$75'),
        ),
      ),
    );
  }

  Widget _chip(String text) => Container(
    margin: const EdgeInsets.only(right: 8),
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
    decoration: BoxDecoration(color: const Color(0xFF6366F1).withValues(alpha: 0.1), borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFF6366F1).withValues(alpha: 0.2))),
    child: Text(text, style: const TextStyle(fontSize: 12, color: Color(0xFF818CF8))),
  );

  Widget _courseCard(String name, String level, String duration, String fee) => Card(
    margin: const EdgeInsets.only(bottom: 8),
    child: ListTile(
      leading: Container(width: 40, height: 40, decoration: BoxDecoration(color: const Color(0xFF6366F1).withValues(alpha: 0.1), borderRadius: BorderRadius.circular(10)), child: const Icon(Icons.school, color: Color(0xFF6366F1), size: 20)),
      title: Text(name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
      subtitle: Text('$level • $duration', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
      trailing: Text(fee, style: const TextStyle(color: Color(0xFF06B6D4), fontWeight: FontWeight.w600, fontSize: 13)),
    ),
  );

  Widget _feeRow(String label, String value) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
      Text(label, style: TextStyle(color: Colors.white.withValues(alpha: 0.5))),
      Text(value, style: const TextStyle(fontWeight: FontWeight.w600, color: Colors.white)),
    ]),
  );

  Widget _docChip(String text) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
    decoration: BoxDecoration(color: const Color(0xFF1E293B), borderRadius: BorderRadius.circular(10), border: Border.all(color: Colors.white.withValues(alpha: 0.05))),
    child: Text(text, style: const TextStyle(fontSize: 12)),
  );
}
