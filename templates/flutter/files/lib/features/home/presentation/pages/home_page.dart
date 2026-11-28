import 'package:flutter/material.dart';

import 'package:{{dartName}}/features/home/data/datasources/home_local_datasource.dart';
import 'package:{{dartName}}/features/home/data/repositories/home_repository_impl.dart';
import 'package:{{dartName}}/features/home/domain/usecases/get_home_summary.dart';
import 'package:{{dartName}}/features/home/presentation/controllers/home_controller.dart';
import 'package:{{dartName}}/features/home/presentation/widgets/home_summary_card.dart';
import 'package:{{dartName}}/shared/widgets/app_section_card.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key, this.controller});

  final HomeController? controller;

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  late final HomeController _controller;
  late final bool _ownsController;

  @override
  void initState() {
    super.initState();
    _ownsController = widget.controller == null;
    _controller = widget.controller ??
        HomeController(
          GetHomeSummary(
            HomeRepositoryImpl(const HomeLocalDataSourceImpl()),
          ),
        );
    _controller.addListener(_onControllerChanged);
    _controller.load();
  }

  @override
  void dispose() {
    _controller.removeListener(_onControllerChanged);
    if (_ownsController) {
      _controller.dispose();
    }
    super.dispose();
  }

  void _onControllerChanged() {
    if (mounted) {
      setState(() {});
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('{{projectName}}')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            const AppSectionCard(
              title: 'Feature-first Flutter starter',
              description:
                  'This screen is wired through domain, data, and presentation layers.',
            ),
            const SizedBox(height: 16),
            Expanded(child: _buildContent()),
          ],
        ),
      ),
    );
  }

  Widget _buildContent() {
    switch (_controller.status) {
      case HomeStatus.initial:
      case HomeStatus.loading:
        return const Center(child: CircularProgressIndicator());
      case HomeStatus.error:
        return Center(
          child: Text(_controller.errorMessage ?? 'Something went wrong'),
        );
      case HomeStatus.ready:
        final summary = _controller.summary;
        if (summary == null) {
          return const Center(child: Text('No summary available'));
        }
        return Align(
          alignment: Alignment.topCenter,
          child: HomeSummaryCard(summary: summary),
        );
    }
  }
}
