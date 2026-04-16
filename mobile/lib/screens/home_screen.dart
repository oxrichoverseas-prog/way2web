import 'package:flutter/material.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            floating: true,
            title: Row(children: [
              Container(
                width: 36, height: 36,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [Color(0xFF6366F1), Color(0xFF06B6D4)]),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Center(child: Text('W', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16))),
              ),
              const SizedBox(width: 10),
              const Text('Way2Vidyalaya', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
            ]),
            actions: [
              IconButton(icon: const Icon(Icons.shopping_cart_outlined), onPressed: () => Navigator.pushNamed(context, '/cart')),
              IconButton(icon: const Icon(Icons.person_outline), onPressed: () => Navigator.pushNamed(context, '/dashboard')),
            ],
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Hero Section
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(colors: [Color(0xFF1E1B4B), Color(0xFF0F172A)]),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('One Application\nMultiple Universities', style: TextStyle(fontSize: 26, fontWeight: FontWeight.bold, color: Colors.white, height: 1.2)),
                        const SizedBox(height: 12),
                        Text('Apply to top universities worldwide with a single form.', style: TextStyle(color: Colors.white.withValues(alpha: 0.6), fontSize: 14)),
                        const SizedBox(height: 20),
                        ElevatedButton(
                          onPressed: () => Navigator.pushNamed(context, '/universities'),
                          child: const Text('Browse Universities →'),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Search
                  TextField(
                    decoration: InputDecoration(
                      hintText: 'Search universities, courses...',
                      prefixIcon: const Icon(Icons.search),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                    ),
                    onSubmitted: (value) => Navigator.pushNamed(context, '/universities'),
                  ),
                  const SizedBox(height: 24),

                  // Popular Countries
                  const Text('Popular Countries', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  SizedBox(
                    height: 100,
                    child: ListView(
                      scrollDirection: Axis.horizontal,
                      children: [
                        _countryCard('🇺🇸', 'USA', '150+'),
                        _countryCard('🇬🇧', 'UK', '95+'),
                        _countryCard('🇨🇦', 'Canada', '80+'),
                        _countryCard('🇦🇺', 'Australia', '65+'),
                        _countryCard('🇩🇪', 'Germany', '70+'),
                        _countryCard('🇮🇳', 'India', '200+'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Featured Universities
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Featured Universities', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                      TextButton(onPressed: () => Navigator.pushNamed(context, '/universities'), child: const Text('See All')),
                    ],
                  ),
                  const SizedBox(height: 12),
                  _universityCard(context, 'Harvard University', 'USA', '#1', '\$75', '\$49,653/yr'),
                  _universityCard(context, 'University of Oxford', 'UK', '#2', '£60', '£26,770/yr'),
                  _universityCard(context, 'IIT Delhi', 'India', '#150', '\$25', '\$1,200/yr'),
                  _universityCard(context, 'TU Munich', 'Germany', '#37', 'Free', '€258/yr'),
                  const SizedBox(height: 24),

                  // How It Works
                  const Text('How It Works', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  _stepCard('1', 'Create Account', 'Sign up and complete your profile'),
                  _stepCard('2', 'Browse Universities', 'Find and compare global universities'),
                  _stepCard('3', 'Add to Cart', 'Select multiple universities'),
                  _stepCard('4', 'One Application', 'Fill a single common form'),
                  _stepCard('5', 'Pay & Submit', 'Secure payment via Razorpay/Stripe'),
                  _stepCard('6', 'Track Progress', 'Monitor application status'),
                  const SizedBox(height: 80),
                ],
              ),
            ),
          ),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: 0,
        type: BottomNavigationBarType.fixed,
        backgroundColor: const Color(0xFF0A0F1E),
        selectedItemColor: const Color(0xFF6366F1),
        unselectedItemColor: Colors.white.withValues(alpha: 0.4),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home_outlined), activeIcon: Icon(Icons.home), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.school_outlined), activeIcon: Icon(Icons.school), label: 'Universities'),
          BottomNavigationBarItem(icon: Icon(Icons.shopping_cart_outlined), activeIcon: Icon(Icons.shopping_cart), label: 'Cart'),
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_outlined), activeIcon: Icon(Icons.dashboard), label: 'Dashboard'),
          BottomNavigationBarItem(icon: Icon(Icons.person_outline), activeIcon: Icon(Icons.person), label: 'Profile'),
        ],
        onTap: (index) {
          switch (index) {
            case 1: Navigator.pushNamed(context, '/universities'); break;
            case 2: Navigator.pushNamed(context, '/cart'); break;
            case 3: Navigator.pushNamed(context, '/dashboard'); break;
            case 4: Navigator.pushNamed(context, '/profile'); break;
          }
        },
      ),
    );
  }

  Widget _countryCard(String flag, String name, String count) {
    return Container(
      width: 90, margin: const EdgeInsets.only(right: 12),
      decoration: BoxDecoration(
        color: const Color(0xFF1E293B),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(flag, style: const TextStyle(fontSize: 28)),
          const SizedBox(height: 4),
          Text(name, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white)),
          Text('$count Unis', style: TextStyle(fontSize: 10, color: Colors.white.withValues(alpha: 0.5))),
        ],
      ),
    );
  }

  Widget _universityCard(BuildContext ctx, String name, String country, String rank, String fee, String tuition) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(children: [
          Container(
            width: 48, height: 48,
            decoration: BoxDecoration(
              gradient: LinearGradient(colors: [const Color(0xFF6366F1).withValues(alpha: 0.2), const Color(0xFF06B6D4).withValues(alpha: 0.2)]),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Center(child: Text(name[0], style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.white))),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
              const SizedBox(height: 2),
              Text('$country • $rank', style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
              const SizedBox(height: 4),
              Text('Fee: $fee • Tuition: $tuition', style: const TextStyle(fontSize: 11, color: Color(0xFF06B6D4))),
            ]),
          ),
          IconButton(
            icon: const Icon(Icons.add_shopping_cart, color: Color(0xFF6366F1), size: 20),
            onPressed: () {},
          ),
        ]),
      ),
    );
  }

  Widget _stepCard(String num, String title, String desc) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF1E293B),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white.withValues(alpha: 0.05)),
      ),
      child: Row(children: [
        Container(
          width: 36, height: 36,
          decoration: BoxDecoration(
            gradient: const LinearGradient(colors: [Color(0xFF6366F1), Color(0xFF06B6D4)]),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Center(child: Text(num, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14))),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(title, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
            Text(desc, style: TextStyle(fontSize: 12, color: Colors.white.withValues(alpha: 0.5))),
          ]),
        ),
      ]),
    );
  }
}
