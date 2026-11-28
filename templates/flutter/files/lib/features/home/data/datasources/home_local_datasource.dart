import '../models/home_summary_model.dart';

abstract class HomeLocalDataSource {
  Future<HomeSummaryModel> getSummary();
}

class HomeLocalDataSourceImpl implements HomeLocalDataSource {
  const HomeLocalDataSourceImpl();

  @override
  Future<HomeSummaryModel> getSummary() async {
    return const HomeSummaryModel(
      title: '{{projectName}}',
      description:
          'A clean Flutter starter with feature-first structure, core services, and tests.',
    );
  }
}
