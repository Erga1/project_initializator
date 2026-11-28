import 'dart:async';

import 'package:flutter/widgets.dart';

import 'app.dart';
import 'core/utils/logger.dart';

Future<void> main() async {
  await runZonedGuarded<Future<void>>(
    () async {
      WidgetsFlutterBinding.ensureInitialized();
      AppLogger.init();
      AppLogger.info('Starting {{projectName}}');
      runApp(const App());
    },
    (error, stackTrace) {
      AppLogger.error('Uncaught zone error', error, stackTrace);
    },
  );
}
