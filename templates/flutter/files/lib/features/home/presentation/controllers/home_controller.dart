import 'package:flutter/foundation.dart';

import '../../domain/entities/home_summary.dart';
import '../../domain/usecases/get_home_summary.dart';

enum HomeStatus { initial, loading, ready, error }

class HomeController extends ChangeNotifier {
  HomeController(this._getHomeSummary);

  final GetHomeSummary _getHomeSummary;

  HomeStatus status = HomeStatus.initial;
  HomeSummary? summary;
  String? errorMessage;

  Future<void> load() async {
    status = HomeStatus.loading;
    errorMessage = null;
    notifyListeners();

    try {
      summary = await _getHomeSummary();
      status = HomeStatus.ready;
    } catch (error) {
      errorMessage = 'Unable to load home summary';
      status = HomeStatus.error;
    }

    notifyListeners();
  }
}
