import 'package:flutter/material.dart';

class CartScreen extends StatefulWidget {
  const CartScreen({super.key});
  @override State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  final List<Map<String, String>> _items = [
    {'name': 'Harvard University', 'country': 'USA', 'course': 'Computer Science', 'fee': '75'},
    {'name': 'University of Oxford', 'country': 'UK', 'course': 'MBA', 'fee': '60'},
    {'name': 'IIT Delhi', 'country': 'India', 'course': 'Data Science', 'fee': '25'},
  ];

  int get total => _items.fold(0, (sum, item) => sum + int.parse(item['fee']!));

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Application Cart', style: TextStyle(fontWeight: FontWeight.bold))),
      body: _items.isEmpty
          ? Center(child: Column(mainAxisSize: MainAxisSize.min, children: [
              const Text('🛒', style: TextStyle(fontSize: 60)),
              const SizedBox(height: 16),
              const Text('Your cart is empty', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Text('Browse universities to add', style: TextStyle(color: Colors.white.withValues(alpha: 0.5))),
              const SizedBox(height: 24),
              ElevatedButton(onPressed: () => Navigator.pushNamed(context, '/universities'), child: const Text('Browse')),
            ]))
          : Column(children: [
              Expanded(
                child: ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: _items.length,
                  itemBuilder: (ctx, i) {
                    final item = _items[i];
                    return Dismissible(
                      key: Key(item['name']!),
                      direction: DismissDirection.endToStart,
                      background: Container(alignment: Alignment.centerRight, padding: const EdgeInsets.only(right: 20), decoration: BoxDecoration(color: Colors.red.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(16)), child: const Icon(Icons.delete, color: Colors.red)),
                      onDismissed: (_) => setState(() => _items.removeAt(i)),
                      child: Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        child: ListTile(
                          leading: Container(width: 48, height: 48, decoration: BoxDecoration(gradient: LinearGradient(colors: [const Color(0xFF6366F1).withValues(alpha: 0.2), const Color(0xFF06B6D4).withValues(alpha: 0.2)]), borderRadius: BorderRadius.circular(12)), child: Center(child: Text(item['name']![0], style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)))),
                          title: Text(item['name']!, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                          subtitle: Text('${item['course']} • ${item['country']}', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
                          trailing: Text('\$${item['fee']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                        ),
                      ),
                    );
                  },
                ),
              ),
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(color: const Color(0xFF0A0F1E), border: Border(top: BorderSide(color: Colors.white.withValues(alpha: 0.05)))),
                child: Column(children: [
                  Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                    Text('Total (${_items.length} universities)', style: TextStyle(color: Colors.white.withValues(alpha: 0.5))),
                    Text('\$$total', style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.white)),
                  ]),
                  const SizedBox(height: 16),
                  SizedBox(width: double.infinity, child: ElevatedButton(onPressed: () {}, child: const Text('Proceed to Pay \& Apply →'))),
                ]),
              ),
            ]),
    );
  }
}
