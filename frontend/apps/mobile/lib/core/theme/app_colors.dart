import 'package:flutter/material.dart';

/// SwachhCity color tokens — civic blue identity, no decorative gradients.
class AppColors {
  static const Color primary = Color(0xFF4A90E2);
  static const Color secondary = Color(0xFF50E3C2);
  static const Color background = Color(0xFFF4F6F8);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color border = Color(0xFFE2E8F0);
  static const Color chipBackground = Color(0xFFEDF2F7);
  static const Color textDark = Color(0xFF2D3748);
  static const Color textLight = Color(0xFF718096);
  static const Color error = Color(0xFFE53E3E);
  static const Color success = Color(0xFF38A169);
  static const Color warning = Color(0xFFD69E2E);

  static const Color statusReported = Color(0xFF3182CE);
  static const Color statusInProgress = Color(0xFFDD6B20);
  static const Color statusResolved = Color(0xFF38A169);

  static Color statusColor(String status) {
    switch (status.toLowerCase()) {
      case 'new':
      case 'reported':
        return statusReported;
      case 'in_progress':
      case 'assigned':
        return statusInProgress;
      case 'resolved':
      case 'completed':
        return statusResolved;
      default:
        return textLight;
    }
  }

  static String statusLabel(String status) {
    switch (status.toLowerCase()) {
      case 'new':
        return 'Reported';
      case 'in_progress':
        return 'In progress';
      case 'resolved':
        return 'Cleaned up';
      default:
        return status;
    }
  }
}
