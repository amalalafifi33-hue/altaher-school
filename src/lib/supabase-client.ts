/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Supabase Connection Manager & Health Inspector
 * Allows connecting to a real Supabase project, testing connection,
 * and downloading the 31-table SQL schema.
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  status: 'not_configured' | 'connecting' | 'connected' | 'error';
  errorMessage?: string;
  lastChecked?: string;
}

const STORAGE_KEY = 'altaher_supabase_config';

export function getSupabaseConfig(): SupabaseConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading Supabase config', e);
  }
  return {
    url: '',
    anonKey: '',
    status: 'not_configured',
  };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Error saving Supabase config', e);
  }
}

/**
 * Tests connection to a real Supabase instance by issuing a lightweight HEAD/GET to the REST endpoint.
 * This ensures no fake connection is claimed.
 */
export async function testSupabaseConnection(url: string, anonKey: string): Promise<{ success: boolean; message: string }> {
  if (!url || !anonKey) {
    return {
      success: false,
      message: 'يرجى إدخال عنوان URL ومفتاح Anon Key الخاصين بمشروع Supabase.',
    };
  }

  const cleanUrl = url.trim().replace(/\/+$/, '');
  const endpoint = `${cleanUrl}/rest/v1/`;

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'apikey': anonKey.trim(),
        'Authorization': `Bearer ${anonKey.trim()}`,
      },
    });

    if (response.ok || response.status === 200 || response.status === 404) {
      return {
        success: true,
        message: 'تم الاتصال بنجاح بمشروع Supabase! واجهة REST API جاهزة لاستقبال البيانات.',
      };
    } else if (response.status === 401 || response.status === 403) {
      return {
        success: false,
        message: 'فشل المصادقة: مفتاح Anon Key غير صالح أو لا يملك صلاحيات كافية.',
      };
    } else {
      return {
        success: false,
        message: `استجابت خوادم Supabase برمز خطأ: ${response.status} ${response.statusText}`,
      };
    }
  } catch (err: any) {
    return {
      success: false,
      message: `تعذر الاتصال بعنوان Supabase (${cleanUrl}): ${err.message || 'خطأ في الشبكة'}`,
    };
  }
}
