import 'package:flutter_test/flutter_test.dart';
import 'package:{{dartName}}/app.dart';

void main() {
  group('App', () {
    testWidgets('renders the home feature shell', (tester) async {
      await tester.pumpWidget(const App());
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.text('{{projectName}}'), findsWidgets);
      expect(find.text('Feature-first Flutter starter'), findsOneWidget);
    });
  });
}
