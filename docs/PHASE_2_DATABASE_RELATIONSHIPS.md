# Phase 2: Database Relationships – YojnaSetu

- `auth.users` 1:1 `profiles` 1:1 `user_preferences`
- `profiles` 1:N `family_members`
- `states` 1:N `districts`
- `departments` 1:N `schemes`
- `scheme_categories` 1:N `schemes`
- `schemes` 1:N `scheme_translations` (unique per `scheme_id, language_code`)
- `schemes` 1:N `scheme_sources`
- `schemes` 1:N `eligibility_rule_sets` 1:N `eligibility_rules` (self-referencing `parent_rule_id` for nested `AND`/`OR`/`NOT` groups)
- `profiles` N:M `schemes` via `saved_schemes` (unique per `user_id, scheme_id`)
- `profiles` 1:N `support_requests` 1:N `support_request_messages`
- `admin_roles` 1:N `admin_users`
