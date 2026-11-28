import 'package:flutter_test/flutter_test.dart';
import 'package:{{dartName}}/features/home/data/datasources/home_local_datasource.dart';
import 'package:{{dartName}}/features/home/data/repositories/home_repository_impl.dart';
import 'package:{{dartName}}/features/home/domain/usecases/get_home_summary.dart';

void main() {
  group('GetHomeSummary', () {
    test('returns summary from repository', () async {
      final repository = HomeRepositoryImpl(const HomeLocalDataSourceImpl());
      final useCase = GetHomeSummary(repository);

      final summary = await useCase();

      expect(summary.title, '{{projectName}}');
      expect(summary.description, isNotEmpty);
    });
  });
}
