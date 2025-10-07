import random
from datetime import datetime
from typing import List, Dict, Any, Callable
from collections import defaultdict

def generate_daily_seed(date_str: str = None) -> int:
    """
    Gera uma semente determinística baseada na data (YYYY-MM-DD)
    Todos os usuários veem a mesma ordem no mesmo dia
    """
    if date_str is None:
        date_str = datetime.now().strftime('%Y-%m-%d')
    
    # Usar hash da data para gerar semente determinística
    return hash(date_str) % (2**32)

def shuffle_with_seed(items: List[Any], seed: int) -> List[Any]:
    """
    Embaralha uma lista usando uma semente determinística
    """
    random.seed(seed)
    shuffled = items.copy()
    random.shuffle(shuffled)
    return shuffled

def smart_sort_ads(
    ads: List[Dict[str, Any]], 
    completeness_calculator: Callable[[Any], int],
    date_str: str = None
) -> List[Dict[str, Any]]:
    """
    Ordena anúncios com a seguinte lógica:
    1. Anúncios destacados sempre aparecem antes dos não destacados
    2. Dentro de cada grupo (destacado/não destacado), ordena por completude
    3. Para anúncios com mesma completude, aplica rodízio diário
    4. Paginação é estável durante todo o dia
    
    Args:
        ads: Lista de anúncios (deve ter campo 'is_featured' e 'id')
        completeness_calculator: Função para calcular completude do anúncio
        date_str: Data no formato YYYY-MM-DD (opcional, usa hoje se não informado)
    
    Returns:
        Lista de anúncios ordenada
    """
    if not ads:
        return []
    
    # Gerar semente do dia
    seed = generate_daily_seed(date_str)
    
    # Separar anúncios destacados e não destacados
    featured_ads = []
    non_featured_ads = []
    
    for ad in ads:
        # Calcular completude para cada anúncio
        ad['completeness'] = completeness_calculator(ad)
        
        if ad.get('is_featured', False):
            featured_ads.append(ad)
        else:
            non_featured_ads.append(ad)
    
    # Ordenar cada grupo por completude (mais completo primeiro)
    featured_ads.sort(key=lambda x: x['completeness'], reverse=True)
    non_featured_ads.sort(key=lambda x: x['completeness'], reverse=True)
    
    # Aplicar rodízio diário para anúncios com mesma completude
    def apply_daily_rotation(ads_group: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        if not ads_group:
            return []
        
        # Agrupar por completude
        completeness_groups = defaultdict(list)
        for ad in ads_group:
            completeness_groups[ad['completeness']].append(ad)
        
        # Aplicar rodízio em cada grupo de completude
        rotated_ads = []
        for completeness in sorted(completeness_groups.keys(), reverse=True):
            group_ads = completeness_groups[completeness]
            
            if len(group_ads) > 1:
                # Aplicar rodízio diário para grupos com mais de 1 anúncio
                # Usar ID do anúncio + semente do dia para garantir consistência
                group_seed = seed + sum(ad['id'] for ad in group_ads)
                rotated_group = shuffle_with_seed(group_ads, group_seed)
                rotated_ads.extend(rotated_group)
            else:
                rotated_ads.extend(group_ads)
        
        return rotated_ads
    
    # Aplicar rodízio em ambos os grupos
    rotated_featured = apply_daily_rotation(featured_ads)
    rotated_non_featured = apply_daily_rotation(non_featured_ads)
    
    # Combinar: destacados primeiro, depois não destacados
    return rotated_featured + rotated_non_featured

def get_pagination_info(
    sorted_ads: List[Dict[str, Any]], 
    page: int, 
    per_page: int
) -> Dict[str, Any]:
    """
    Calcula informações de paginação para anúncios já ordenados
    
    Args:
        sorted_ads: Lista de anúncios já ordenada
        page: Página atual (1-indexed)
        per_page: Itens por página
    
    Returns:
        Dicionário com informações de paginação
    """
    total = len(sorted_ads)
    pages = (total + per_page - 1) // per_page
    
    start_idx = (page - 1) * per_page
    end_idx = start_idx + per_page
    
    paginated_ads = sorted_ads[start_idx:end_idx]
    
    return {
        'items': paginated_ads,
        'pagination': {
            'page': page,
            'per_page': per_page,
            'total': total,
            'pages': pages,
            'has_next': end_idx < total,
            'has_prev': page > 1
        }
    }

def smart_sort_and_paginate(
    ads: List[Dict[str, Any]], 
    completeness_calculator: Callable[[Any], int],
    page: int = 1,
    per_page: int = 12,
    date_str: str = None
) -> Dict[str, Any]:
    """
    Função combinada que ordena anúncios e aplica paginação
    
    Args:
        ads: Lista de anúncios
        completeness_calculator: Função para calcular completude
        page: Página atual
        per_page: Itens por página
        date_str: Data para rodízio (opcional)
    
    Returns:
        Dicionário com anúncios paginados e informações de paginação
    """
    sorted_ads = smart_sort_ads(ads, completeness_calculator, date_str)
    return get_pagination_info(sorted_ads, page, per_page)
