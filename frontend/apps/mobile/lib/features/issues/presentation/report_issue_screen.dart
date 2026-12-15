import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:geocoding/geocoding.dart';
import 'package:image_picker/image_picker.dart';
import 'package:lucide_flutter/lucide_flutter.dart';
import '../../../core/theme/app_colors.dart';
import '../data/issue_repository.dart'
    show IssueRepository, DuplicateIssueException, DuplicateIssueInfo;
import 'issue_detail_screen.dart';

class ReportIssueScreen extends StatefulWidget {
  const ReportIssueScreen({super.key});

  @override
  State<ReportIssueScreen> createState() => _ReportIssueScreenState();
}

enum _LocationState { loading, ready, denied, disabled, error }

class _ReportIssueScreenState extends State<ReportIssueScreen> {
  bool _isLoading = false;
  final _formKey = GlobalKey<FormState>();
  final _descriptionController = TextEditingController();
  final _issueRepository = IssueRepository();

  Uint8List? _imageBytes;
  Position? _currentPosition;
  String _locationDisplay = 'Getting location…';
  _LocationState _locationState = _LocationState.loading;
  String _selectedCategory = 'Open Garbage Dump';
  bool _postAnonymously = false;

  static const _categories = [
    'Open Garbage Dump',
    'Plastic Pollution',
    'Open Burning',
    'Water Body Pollution',
    'Construction Waste',
    'Electronic Waste (E-Waste)',
    'Biomedical Waste',
    'Green Space Degradation',
    'Drainage Blockage',
    'Water Pollution / Contaminated Water',
    'Garbage Overflow',
    'Illegal Dumping / Litter',
    'Other Environmental Issues',
  ];

  IconData _getCategoryIcon(String category) {
    final cat = category.toLowerCase();
    if (cat.contains('garbage') ||
        cat.contains('dump') ||
        cat.contains('overflow') ||
        cat.contains('litter')) {
      return LucideIcons.trash2;
    }
    if (cat.contains('plastic')) return LucideIcons.package;
    if (cat.contains('burning') || cat.contains('fire')) {
      return LucideIcons.flame;
    }
    if (cat.contains('water') || cat.contains('pollution')) {
      return LucideIcons.droplets;
    }
    if (cat.contains('construction')) return LucideIcons.building2;
    if (cat.contains('electronic') || cat.contains('e-waste')) {
      return LucideIcons.cpu;
    }
    if (cat.contains('biomedical') || cat.contains('medical')) {
      return LucideIcons.syringe;
    }
    if (cat.contains('green')) return LucideIcons.treePine;
    if (cat.contains('drainage') || cat.contains('drain')) {
      return LucideIcons.gauge;
    }
    return LucideIcons.circleAlert;
  }

  @override
  void initState() {
    super.initState();
    _getCurrentLocation();
  }

  @override
  void dispose() {
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _pickImage(ImageSource source) async {
    try {
      final pickedFile = await ImagePicker().pickImage(
        source: source,
        imageQuality: 70,
        maxWidth: 1280,
        maxHeight: 1280,
      );
      if (pickedFile == null) return;
      final bytes = await pickedFile.readAsBytes();
      const maxSizeBytes = 2 * 1024 * 1024;
      if (bytes.length > maxSizeBytes) {
        _showSnackBar(
          'Image is too large. Please choose a smaller photo.',
          isError: true,
        );
        return;
      }
      setState(() => _imageBytes = bytes);
    } catch (e) {
      _showSnackBar('Failed to pick image', isError: true);
    }
  }

  Future<void> _getCurrentLocation() async {
    setState(() {
      _locationState = _LocationState.loading;
      _locationDisplay = 'Getting location…';
    });

    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      setState(() {
        _locationState = _LocationState.disabled;
        _locationDisplay = 'Location services off — tap to retry';
      });
      return;
    }

    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied) {
      setState(() {
        _locationState = _LocationState.denied;
        _locationDisplay = 'Permission denied — tap to enable';
      });
      return;
    }
    if (permission == LocationPermission.deniedForever) {
      setState(() {
        _locationState = _LocationState.denied;
        _locationDisplay = 'Open settings to enable location';
      });
      return;
    }

    try {
      final position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
      String display =
          '${position.latitude.toStringAsFixed(4)}, ${position.longitude.toStringAsFixed(4)}';
      try {
        final marks = await placemarkFromCoordinates(
          position.latitude,
          position.longitude,
        );
        if (marks.isNotEmpty) {
          final p = marks.first;
          final city = p.locality ?? p.subAdministrativeArea ?? '';
          final area = p.administrativeArea ?? '';
          display = [city, area].where((s) => s.isNotEmpty).join(', ');
          if (display.isEmpty) {
            display =
                '${position.latitude.toStringAsFixed(4)}, ${position.longitude.toStringAsFixed(4)}';
          }
        }
      } catch (_) {}

      if (!mounted) return;
      setState(() {
        _currentPosition = position;
        _locationState = _LocationState.ready;
        _locationDisplay = display;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _locationState = _LocationState.error;
        _locationDisplay = 'Could not get location — tap to retry';
      });
    }
  }

  void _resetForm() {
    setState(() {
      _descriptionController.clear();
      _imageBytes = null;
      _selectedCategory = 'Open Garbage Dump';
      _postAnonymously = false;
    });
  }

  Future<void> _submitIssue() async {
    if (_isLoading) return;
    if (!_formKey.currentState!.validate()) return;
    if (_imageBytes == null) {
      _showSnackBar('Please add a photo of the issue.', isError: true);
      return;
    }
    if (_currentPosition == null) {
      _showSnackBar('Location is required. Tap the location bar to retry.',
          isError: true);
      return;
    }

    setState(() => _isLoading = true);

    Position? fresh = _currentPosition;
    try {
      fresh = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
    } catch (_) {}

    if (fresh == null) {
      setState(() => _isLoading = false);
      _showSnackBar('Location is not available.', isError: true);
      return;
    }

    try {
      final issue = await _issueRepository.createIssue(
        description: _descriptionController.text.trim(),
        category: _selectedCategory,
        lat: fresh.latitude,
        lng: fresh.longitude,
        imageBytes: _imageBytes!,
        isAnonymous: _postAnonymously,
        addressLine1: '',
        addressLine2: '',
        street: '',
        landmark: '',
        pincode: '',
      );

      if (!mounted) return;
      _resetForm();
      await showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
          title: const Text('Report submitted'),
          content: const Text(
            'Thank you. Your environmental report is now visible to the community.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Done'),
            ),
            ElevatedButton(
              onPressed: () {
                Navigator.pop(ctx);
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => IssueDetailScreen(issue: issue),
                  ),
                );
              },
              child: const Text('View report'),
            ),
          ],
        ),
      );
    } on DuplicateIssueException catch (e) {
      if (mounted) _showDuplicateDialog(e.message, e.duplicates);
    } catch (e) {
      if (mounted) {
        var msg = e.toString();
        if (msg.startsWith('Exception: ')) msg = msg.substring(12);
        _showSnackBar(msg, isError: true);
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _showSnackBar(String message, {bool isError = false}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: isError ? AppColors.error : AppColors.success,
      ),
    );
  }

  void _showDuplicateDialog(
    String message,
    List<DuplicateIssueInfo> duplicates,
  ) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Similar report nearby'),
        content: Text(message),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          if (duplicates.isNotEmpty)
            ElevatedButton(
              onPressed: () {
                Navigator.pop(ctx);
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => IssueDetailScreen(
                      issueId: duplicates.first.issueId,
                    ),
                  ),
                );
              },
              child: const Text('View existing'),
            ),
        ],
      ),
    );
  }

  Color get _locationAccent {
    switch (_locationState) {
      case _LocationState.ready:
        return AppColors.success;
      case _LocationState.loading:
        return AppColors.primary;
      default:
        return AppColors.warning;
    }
  }

  @override
  Widget build(BuildContext context) {
    final bottomPad = MediaQuery.of(context).padding.bottom;
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Report an issue'),
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        titleTextStyle: const TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w600,
          color: Colors.white,
        ),
        iconTheme: const IconThemeData(color: Colors.white),
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Photo first
                    Row(
                      children: [
                        Expanded(
                          child: _ImageButton(
                            icon: LucideIcons.image,
                            text: 'Gallery',
                            onTap: () => _pickImage(ImageSource.gallery),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _ImageButton(
                            icon: LucideIcons.camera,
                            text: 'Camera',
                            onTap: () => _pickImage(ImageSource.camera),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Capture a clear photo of the waste or pollution.',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textLight,
                      ),
                    ),
                    if (_imageBytes != null) ...[
                      const SizedBox(height: 12),
                      Stack(
                        alignment: Alignment.topRight,
                        children: [
                          ClipRRect(
                            borderRadius: BorderRadius.circular(12),
                            child: Image.memory(
                              _imageBytes!,
                              fit: BoxFit.cover,
                              width: double.infinity,
                              height: 200,
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.cancel, color: Colors.white),
                            onPressed: () =>
                                setState(() => _imageBytes = null),
                          ),
                        ],
                      ),
                    ],
                    const SizedBox(height: 20),

                    // Location
                    GestureDetector(
                      onTap: _getCurrentLocation,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 14,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Row(
                          children: [
                            Icon(LucideIcons.mapPin,
                                color: _locationAccent, size: 18),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                _locationDisplay,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                            ),
                            if (_locationState == _LocationState.loading)
                              const SizedBox(
                                width: 16,
                                height: 16,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            else
                              const Icon(Icons.refresh,
                                  size: 18, color: AppColors.textLight),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 20),

                    TextFormField(
                      controller: _descriptionController,
                      decoration: const InputDecoration(
                        hintText: 'Describe what you see',
                        alignLabelWithHint: true,
                      ),
                      maxLines: 4,
                      validator: (v) =>
                          (v == null || v.trim().isEmpty)
                              ? 'Please enter a description'
                              : null,
                    ),
                    const SizedBox(height: 16),

                    DropdownButtonFormField<String>(
                      initialValue: _selectedCategory,
                      isExpanded: true,
                      items: _categories
                          .map(
                            (v) => DropdownMenuItem(
                              value: v,
                              child: Text(
                                v,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          )
                          .toList(),
                      onChanged: (val) =>
                          setState(() => _selectedCategory = val!),
                      decoration: InputDecoration(
                        labelText: 'Category',
                        prefixIcon: Icon(
                          _getCategoryIcon(_selectedCategory),
                          color: AppColors.textLight,
                        ),
                      ),
                      selectedItemBuilder: (context) => _categories
                          .map(
                            (v) => Align(
                              alignment: Alignment.centerLeft,
                              child: Text(
                                v,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          )
                          .toList(),
                    ),
                    const SizedBox(height: 16),

                    Container(
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: SwitchListTile(
                        title: const Text(
                          'Post anonymously',
                          style: TextStyle(fontWeight: FontWeight.w600),
                        ),
                        subtitle: const Text(
                          'Your name will not appear on the public feed.',
                        ),
                        value: _postAnonymously,
                        onChanged: (v) =>
                            setState(() => _postAnonymously = v),
                        activeThumbColor: AppColors.primary,
                      ),
                    ),
                    SizedBox(height: 24 + bottomPad),
                  ],
                ),
              ),
            ),
          ),
          SafeArea(
            top: false,
            child: Container(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
              decoration: const BoxDecoration(
                color: AppColors.surface,
                border: Border(top: BorderSide(color: AppColors.border)),
              ),
              child: SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: _isLoading ? null : _submitIssue,
                  child: _isLoading
                      ? const SizedBox(
                          width: 22,
                          height: 22,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : const Text('Submit report'),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ImageButton extends StatelessWidget {
  final IconData icon;
  final String text;
  final VoidCallback onTap;

  const _ImageButton({
    required this.icon,
    required this.text,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 20),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppColors.border),
        ),
        child: Column(
          children: [
            Icon(icon, color: AppColors.primary, size: 28),
            const SizedBox(height: 8),
            Text(text, style: const TextStyle(fontWeight: FontWeight.w500)),
          ],
        ),
      ),
    );
  }
}
