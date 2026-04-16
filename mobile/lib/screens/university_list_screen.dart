import 'package:flutter/material.dart';

class UniversityListScreen extends StatefulWidget {
  const UniversityListScreen({super.key});
  @override
  State<UniversityListScreen> createState() => _UniversityListScreenState();
}

class _UniversityListScreenState extends State<UniversityListScreen> {
  String _selectedCountry = 'All';
  String _searchQuery = '';

  final _universities = [
    {'name': 'Harvard University', 'country': 'USA', 'ranking': '#1', 'fee': '\$75', 'tuition': '\$49,653/yr', 'acceptance': '3.4%'},
    {'name': 'University of Oxford', 'country': 'UK', 'ranking': '#2', 'fee': '£60', 'tuition': '£26,770/yr', 'acceptance': '17.5%'},
    {'name': 'IIT Delhi', 'country': 'India', 'ranking': '#150', 'fee': '\$25', 'tuition': '\$1,200/yr', 'acceptance': '1.5%'},
    {'name': 'University of Toronto', 'country': 'Canada', 'ranking': '#21', 'fee': 'C\$85', 'tuition': 'C\$45,900/yr', 'acceptance': '43%'},
    {'name': 'TU Munich', 'country': 'Germany', 'ranking': '#37', 'fee': 'Free', 'tuition': '€258/yr', 'acceptance': '8%'},
    {'name': 'University of Melbourne', 'country': 'Australia', 'ranking': '#14', 'fee': 'A\$100', 'tuition': 'A\$30,000/yr', 'acceptance': '70%'},
    {'name': 'MIT', 'country': 'USA', 'ranking': '#1', 'fee': '\$75', 'tuition': '\$57,590/yr', 'acceptance': '3.9%'},
    {'name': 'Stanford University', 'country': 'USA', 'ranking': '#3', 'fee': '\$90', 'tuition': '\$56,169/yr', 'acceptance': '3.6%'},
  ];

  @override
  Widget build(BuildContext context) {
    var filtered = _universities.where((u) {
      if (_selectedCountry != 'All' && u['country'] != _selectedCountry) return false;
      if (_searchQuery.isNotEmpty && !u['name']!.toLowerCase().contains(_searchQuery.toLowerCase())) return false;
      return true;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Universities', style: TextStyle(fontWeight: FontWeight.bold))),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            TextField(
              onChanged: (v) => setState(() => _searchQuery = v),
              decoration: InputDecoration(hintText: 'Search universities...', prefixIcon: const Icon(Icons.search), border: OutlineInputBorder(borderRadius: BorderRadius.circular(12))),
            ),
            const SizedBox(height: 12),
            SizedBox(
              height: 36,
              child: ListView(scrollDirection: Axis.horizontal, children: [
                for (var c in ['All', 'USA', 'UK', 'Canada', 'India', 'Germany', 'Australia'])
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(c, style: const TextStyle(fontSize: 12)),
                      selected: _selectedCountry == c,
                      onSelected: (s) => setState(() => _selectedCountry = c),
                      selectedColor: const Color(0xFF6366F1),
                      backgroundColor: const Color(0xFF1E293B),
                    ),
                  ),
              ]),
            ),
          ]),
        ),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: filtered.length,
            itemBuilder: (ctx, i) {
              final u = filtered[i];
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Container(
                        width: 48, height: 48,
                        decoration: BoxDecoration(
                          gradient: LinearGradient(colors: [const Color(0xFF6366F1).withValues(alpha: 0.2), const Color(0xFF06B6D4).withValues(alpha: 0.2)]),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Center(child: Text(u['name']![0], style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold))),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(u['name']!, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
                          Text('${u['country']} • ${u['ranking']}', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
                        ]),
                      ),
                    ]),
                    const SizedBox(height: 12),
                    Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                      _info('App Fee', u['fee']!, const Color(0xFF06B6D4)),
                      _info('Tuition', u['tuition']!, const Color(0xFF6366F1)),
                      _info('Accept', u['acceptance']!, const Color(0xFF10B981)),
                    ]),
                    const SizedBox(height: 12),
                    Row(children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () {},
                          style: OutlinedButton.styleFrom(side: BorderSide(color: Colors.white.withValues(alpha: 0.1))),
                          child: const Text('Details', style: TextStyle(fontSize: 13)),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () {},
                          icon: const Icon(Icons.add_shopping_cart, size: 16),
                          label: const Text('Add to Cart', style: TextStyle(fontSize: 13)),
                        ),
                      ),
                    ]),
                  ]),
                ),
              );
            },
          ),
        ),
      ]),
    );
  }

  Widget _info(String label, String value, Color color) {
    return Column(children: [
      Text(label, style: TextStyle(fontSize: 10, color: Colors.white.withValues(alpha: 0.4))),
      const SizedBox(height: 2),
      Text(value, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: color)),
    ]);
  }
}
