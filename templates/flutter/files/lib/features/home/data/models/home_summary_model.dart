import '../../domain/entities/home_summary.dart';

class HomeSummaryModel extends HomeSummary {
  const HomeSummaryModel({
    required super.title,
    required super.description,
  });

  factory HomeSummaryModel.fromJson(Map<String, dynamic> json) {
    return HomeSummaryModel(
      title: json['title'] as String? ?? '{{projectName}}',
      description: json['description'] as String? ?? 'Project scaffold ready.',
    );
  }

  Map<String, dynamic> toJson() {
    return <String, dynamic>{
      'title': title,
      'description': description,
    };
  }
}
