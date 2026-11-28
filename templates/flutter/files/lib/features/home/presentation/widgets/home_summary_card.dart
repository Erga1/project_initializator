import 'package:flutter/material.dart';

import '../../domain/entities/home_summary.dart';

class HomeSummaryCard extends StatelessWidget {
  const HomeSummaryCard({super.key, required this.summary});

  final HomeSummary summary;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            Text(summary.title, style: theme.textTheme.headlineSmall),
            const SizedBox(height: 8),
            Text(summary.description, style: theme.textTheme.bodyMedium),
          ],
        ),
      ),
    );
  }
}
