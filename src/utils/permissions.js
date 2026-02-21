// Роли: Администратор, Инженер, Руководитель
export const ROLE_NAMES = { ADMIN: 'Администратор', ENGINEER: 'Инженер', MANAGER: 'Руководитель' };
export const ROLES_LIST = ['Администратор', 'Инженер', 'Руководитель'];

export function hasMenuAccess(roleName, menuId) {
  const r = String(roleName || '');
  switch (menuId) {
    case 'dashboard':
      return true;
    case 'equipment':
      return [ROLE_NAMES.ADMIN, ROLE_NAMES.ENGINEER, ROLE_NAMES.MANAGER].includes(r);
    case 'clients':
      return r === ROLE_NAMES.ADMIN;
    case 'orders':
      return [ROLE_NAMES.ADMIN, ROLE_NAMES.MANAGER].includes(r);
    case 'service':
      return [ROLE_NAMES.ADMIN, ROLE_NAMES.ENGINEER, ROLE_NAMES.MANAGER].includes(r);
    case 'reports':
      return [ROLE_NAMES.ADMIN, ROLE_NAMES.MANAGER].includes(r);
    case 'settings':
      return r === ROLE_NAMES.ADMIN;
    default:
      return false;
  }
}

// Может ли роль создавать/редактировать/удалять в разделе
export function canEdit(roleName, section) {
  const r = String(roleName || '');
  switch (section) {
    case 'equipment':
      return r === ROLE_NAMES.ADMIN; // инженер и руководитель — только просмотр
    case 'clients':
      return r === ROLE_NAMES.ADMIN;
    case 'orders':
      return r === ROLE_NAMES.ADMIN; // руководитель — только чтение
    case 'service':
      return r === ROLE_NAMES.ADMIN || r === ROLE_NAMES.ENGINEER; // руководитель — только чтение
    case 'reports':
      return true; // формирование доступно админу и руководителю
    default:
      return false;
  }
}

export function canCreate(roleName, section) {
  return canEdit(roleName, section);
}

export function canDelete(roleName, section) {
  return canEdit(roleName, section);
}
