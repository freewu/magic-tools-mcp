import { format } from 'sql-formatter';

export const module = {
  /** 使用 sql-formatter 格式化 SQL (支持 mysql/postgresql/sqlite 等语言, keywordCase: upper/lower/preserve, indentStyle: standard/tabularLeft/tabularRight) */
  formatSql(sql: string, language = 'mysql', keywordCase: 'upper' | 'lower' | 'preserve' = 'upper', indentStyle: 'standard' | 'tabularLeft' | 'tabularRight' = 'standard'): string {
    return format(sql, { language: language as any, keywordCase, indentStyle });
  },
};
