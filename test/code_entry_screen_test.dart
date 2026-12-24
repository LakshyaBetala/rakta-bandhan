import 'package:cloud_functions/cloud_functions.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:rakta_bandhan/screens/login_code_screen.dart';
import 'package:rakta_bandhan/screens/login_screen.dart' show friendlyAuthError;
import 'package:rakta_bandhan/services/backend.dart';
import 'package:rakta_bandhan/widgets/rb_icon.dart';

FirebaseFunctionsException _error(String code, String message) => FirebaseFunctionsException(code: code, message: message);

void main() {
  test('our own sentences reach the user; raw network errors do not', () {
    expect(friendlyAuthError(_error('failed-precondition', 'This code has expired. Ask for a new one.')), 'This code has expired. Ask for a new one.');
    expect(friendlyAuthError(_error('resource-exhausted', 'Too many codes for this email today. Try again tomorrow.')), 'Too many codes for this email today. Try again tomorrow.');
    expect(friendlyAuthError(_error('unavailable', 'We couldn’t send the email. Check the address and try again.')), 'We couldn’t send the email. Check the address and try again.');
    expect(friendlyAuthError(_error('unavailable', 'Unable to resolve host "x.net": No address associated with hostname')), contains('Check your connection'));
    expect(friendlyAuthError(_error('resource-exhausted', 'RESOURCE_EXHAUSTED')), contains('Wait a few minutes'));
  });

  test('a number counts as confirmed only while it is the number on the profile', () {
    expect(Backend.phoneConfirmed({'phone': '9876543210', 'phone_verified_for': '9876543210'}), isTrue);
    expect(Backend.phoneConfirmed({'phone': '9876543211', 'phone_verified_for': '9876543210'}), isFalse);
    expect(Backend.phoneConfirmed({'phone': '9876543210'}), isFalse);
    expect(Backend.phoneConfirmed({'phone': ''}), isFalse);
    expect(Backend.phoneConfirmed(null), isFalse);
  });

  testWidgets('the sixth digit submits; a refused code shows why and clears the boxes', (tester) async {
    final tried = <String>[];
    await tester.pumpWidget(MaterialApp(
      home: CodeEntryScreen(
        destination: 'WhatsApp on ••••• ••210',
        icon: RbGlyph.phone,
        backTooltip: 'Not now',
        help: 'help',
        note: 'note',
        onResend: () async => 30,
        onVerify: (code) async {
          tried.add(code);
          throw _error('permission-denied', 'That code isn’t right. 4 tries left.');
        },
      ),
    ));
    expect(find.textContaining('WhatsApp on ••••• ••210', findRichText: true), findsOneWidget);
    await tester.enterText(find.byType(TextField), '042137');
    await tester.pump();
    await tester.pump();
    expect(tried, ['042137']);
    expect(find.text('That code isn’t right. 4 tries left.'), findsOneWidget);
    expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, isEmpty);
    await tester.pumpWidget(const SizedBox());
  });
}
