import 'package:flutter/material.dart';
import '../services/backend.dart';
import '../services/phone_privacy.dart';
import '../widgets/rb_icon.dart';
import 'login_code_screen.dart';
import 'login_screen.dart' show friendlyAuthError;

/// Sends a code on WhatsApp to the member's own number and asks for it.
/// True once the number is confirmed.
Future<bool> confirmPhoneOnWhatsApp(BuildContext context, {required String phone}) async {
  final messenger = ScaffoldMessenger.of(context);
  final navigator = Navigator.of(context);
  try {
    final wait = await Backend.instance.requestPhoneCode();
    if (wait == null) return true;
    if (!navigator.mounted) return false;
    final confirmed = await navigator.push<bool>(MaterialPageRoute(
      builder: (_) => CodeEntryScreen(
        destination: 'WhatsApp on ${maskPhone(phone)}',
        icon: RbGlyph.phone,
        backTooltip: 'Not now',
        help: 'No message? Check that this number is on WhatsApp.',
        note: 'The code works for 10 minutes. Never share it with anyone.',
        resendAfterSeconds: wait,
        onResend: () async => await Backend.instance.requestPhoneCode() ?? 0,
        onVerify: (code) async {
          await Backend.instance.verifyPhoneCode(code);
          navigator.pop(true);
        },
      ),
    ));
    if (confirmed == true) messenger.showSnackBar(const SnackBar(content: Text('Your number is confirmed.')));
    return confirmed ?? false;
  } catch (e) {
    messenger.showSnackBar(SnackBar(content: Text(friendlyAuthError(e))));
    return false;
  }
}

/// Before raising or accepting a request: true at once unless
/// `config/features.phone_required` is on and this number isn't confirmed.
/// The rules enforce the same thing, so a failed read just lets them decide.
Future<bool> ensurePhoneConfirmed(BuildContext context) async {
  try {
    final check = await Backend.instance.phoneCheck().timeout(const Duration(seconds: 5));
    if (!check.required) return true;
    final donor = (await Backend.instance.myDonorDoc()).data();
    if (Backend.phoneConfirmed(donor)) return true;
    if (!context.mounted) return false;
    return await confirmPhoneOnWhatsApp(context, phone: donor?['phone'] as String? ?? '');
  } catch (_) {
    return true;
  }
}
