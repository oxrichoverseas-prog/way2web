import 'package:flutter/material.dart';

class ApplicationFormScreen extends StatefulWidget {
  const ApplicationFormScreen({super.key});
  @override State<ApplicationFormScreen> createState() => _ApplicationFormScreenState();
}

class _ApplicationFormScreenState extends State<ApplicationFormScreen> {
  int _currentStep = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Application Form', style: TextStyle(fontWeight: FontWeight.bold))),
      body: Stepper(
        currentStep: _currentStep,
        onStepContinue: () => setState(() { if (_currentStep < 3) _currentStep++; }),
        onStepCancel: () => setState(() { if (_currentStep > 0) _currentStep--; }),
        controlsBuilder: (context, details) => Padding(
          padding: const EdgeInsets.only(top: 16),
          child: Row(children: [
            ElevatedButton(onPressed: details.onStepContinue, child: Text(_currentStep == 3 ? 'Submit' : 'Continue')),
            const SizedBox(width: 8),
            if (_currentStep > 0) TextButton(onPressed: details.onStepCancel, child: const Text('Back')),
          ]),
        ),
        steps: [
          Step(
            title: const Text('Personal Details'),
            isActive: _currentStep >= 0,
            content: Column(children: [
              TextField(decoration: const InputDecoration(labelText: 'First Name')),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'Last Name')),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'Date of Birth'), keyboardType: TextInputType.datetime),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'Nationality')),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'Passport Number')),
            ]),
          ),
          Step(
            title: const Text('Academic History'),
            isActive: _currentStep >= 1,
            content: Column(children: [
              TextField(decoration: const InputDecoration(labelText: 'Institution Name')),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'Degree')),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'GPA / Percentage'), keyboardType: TextInputType.number),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'Year of Graduation'), keyboardType: TextInputType.number),
            ]),
          ),
          Step(
            title: const Text('Test Scores'),
            isActive: _currentStep >= 2,
            content: Column(children: [
              TextField(decoration: const InputDecoration(labelText: 'IELTS Score'), keyboardType: TextInputType.number),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'TOEFL Score'), keyboardType: TextInputType.number),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'GRE Score'), keyboardType: TextInputType.number),
              const SizedBox(height: 12),
              TextField(decoration: const InputDecoration(labelText: 'GMAT Score'), keyboardType: TextInputType.number),
            ]),
          ),
          Step(
            title: const Text('Documents'),
            isActive: _currentStep >= 3,
            content: Column(children: [
              _uploadButton('📄 Upload Passport'),
              _uploadButton('📜 Upload Transcripts'),
              _uploadButton('🎓 Upload Certificates'),
              _uploadButton('📝 Upload SOP'),
              _uploadButton('💌 Upload Recommendation Letters'),
            ]),
          ),
        ],
      ),
    );
  }

  Widget _uploadButton(String label) => Container(
    margin: const EdgeInsets.only(bottom: 12),
    child: OutlinedButton.icon(
      onPressed: () {},
      icon: const Icon(Icons.upload_file, size: 18),
      label: Text(label, style: const TextStyle(fontSize: 13)),
      style: OutlinedButton.styleFrom(
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
        side: BorderSide(color: Colors.white.withValues(alpha: 0.1)),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    ),
  );
}
