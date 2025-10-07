def calculate_land_completeness(land):
    """Calcula a completude do anúncio de terreno (0-100)"""
    try:
        fields = [
            'title', 'description', 'total_area_sqm', 'front_m', 'back_m',
            'zoning', 'soil_type', 'distances_notes', 'iptu_estimated',
            'price_total', 'price_per_sqm', 'financing_details'
        ]
        
        # Campos obrigatórios (title, description, images)
        required_fields = ['title', 'description']
        required_score = 0
        for field in required_fields:
            # Verificar se é objeto ou dicionário
            if hasattr(land, field):
                value = getattr(land, field)
            else:
                value = land.get(field)
            
            if value and str(value).strip():
                required_score += 1
        
        # Se não tem campos obrigatórios, retorna 0
        if required_score < len(required_fields):
            return 0
        
        # Campos opcionais
        optional_fields = [f for f in fields if f not in required_fields]
        optional_score = 0
        for field in optional_fields:
            # Verificar se é objeto ou dicionário
            if hasattr(land, field):
                value = getattr(land, field)
            else:
                value = land.get(field)
            
            if value and str(value).strip():
                optional_score += 1
        
        # Adicionar pontos por imagens (até 5 imagens = 20 pontos)
        try:
            if hasattr(land, 'get_images'):
                image_count = len(land.get_images()) if land.get_images() else 0
            else:
                images = land.get('images', [])
                image_count = len(images) if images else 0
        except:
            image_count = 0
        image_score = min(image_count * 4, 20)  # 4 pontos por imagem, máximo 20
        
        # Adicionar pontos por documentos (até 3 documentos = 10 pontos)
        try:
            if hasattr(land, 'get_documents'):
                doc_count = len(land.get_documents()) if land.get_documents() else 0
            else:
                documents = land.get('documents', [])
                doc_count = len(documents) if documents else 0
        except:
            doc_count = 0
        doc_score = min(doc_count * 3.33, 10)  # ~3.33 pontos por doc, máximo 10
        
        # Calcular score total (40% obrigatórios + 40% opcionais + 20% extras)
        total_score = (
            (required_score / len(required_fields)) * 40 +
            (optional_score / len(optional_fields)) * 40 +
            (image_score + doc_score)
        )
        
        return min(int(total_score), 100)
    except Exception as e:
        print(f"Erro ao calcular completude do terreno: {e}")
        return 0

def calculate_real_estate_completeness(real_estate):
    """Calcula a completude do anúncio de imóvel (0-100)"""
    fields = [
        'title', 'description', 'property_type', 'built_area_sqm', 'usable_area_sqm',
        'bedrooms', 'bathrooms', 'parking_spaces', 'floor_number', 'hoa_fee', 'iptu',
        'address', 'proximity_notes', 'registry_info', 'visit_availability', 'price_total'
    ]
    
    # Campos obrigatórios (title, description, images)
    required_fields = ['title', 'description']
    required_score = 0
    for field in required_fields:
        # Verificar se é objeto ou dicionário
        if hasattr(real_estate, field):
            value = getattr(real_estate, field)
        else:
            value = real_estate.get(field)
        
        if value and str(value).strip():
            required_score += 1
    
    # Se não tem campos obrigatórios, retorna 0
    if required_score < len(required_fields):
        return 0
    
    # Campos opcionais
    optional_fields = [f for f in fields if f not in required_fields]
    optional_score = 0
    for field in optional_fields:
        # Verificar se é objeto ou dicionário
        if hasattr(real_estate, field):
            value = getattr(real_estate, field)
        else:
            value = real_estate.get(field)
        
        if value and str(value).strip():
            optional_score += 1
    
    # Adicionar pontos por imagens (até 10 imagens = 20 pontos)
    try:
        if hasattr(real_estate, 'get_images'):
            image_count = len(real_estate.get_images()) if real_estate.get_images() else 0
        else:
            images = real_estate.get('images', [])
            image_count = len(images) if images else 0
    except:
        image_count = 0
    image_score = min(image_count * 2, 20)  # 2 pontos por imagem, máximo 20
    
    # Adicionar pontos por documentos (até 3 documentos = 10 pontos)
    try:
        if hasattr(real_estate, 'get_documents'):
            doc_count = len(real_estate.get_documents()) if real_estate.get_documents() else 0
        else:
            documents = real_estate.get('documents', [])
            doc_count = len(documents) if documents else 0
    except:
        doc_count = 0
    doc_score = min(doc_count * 3.33, 10)  # ~3.33 pontos por doc, máximo 10
    
    # Calcular score total (40% obrigatórios + 40% opcionais + 20% extras)
    total_score = (
        (required_score / len(required_fields)) * 40 +
        (optional_score / len(optional_fields)) * 40 +
        (image_score + doc_score)
    )
    
    return min(int(total_score), 100)

def calculate_vehicle_completeness(vehicle):
    """Calcula a completude do anúncio de veículo (0-100)"""
    fields = [
        'title', 'description', 'brand', 'model', 'year', 'mileage',
        'fuel_type', 'transmission', 'color', 'doors', 'price'
    ]
    
    # Campos obrigatórios (title, description, brand, model, year, price)
    required_fields = ['title', 'description', 'brand', 'model', 'year', 'price']
    required_score = 0
    for field in required_fields:
        # Verificar se é objeto ou dicionário
        if hasattr(vehicle, field):
            value = getattr(vehicle, field)
        else:
            value = vehicle.get(field)
        
        if value and str(value).strip():
            required_score += 1
    
    # Se não tem campos obrigatórios, retorna 0
    if required_score < len(required_fields):
        return 0
    
    # Campos opcionais
    optional_fields = [f for f in fields if f not in required_fields]
    optional_score = 0
    for field in optional_fields:
        # Verificar se é objeto ou dicionário
        if hasattr(vehicle, field):
            value = getattr(vehicle, field)
        else:
            value = vehicle.get(field)
        
        if value and str(value).strip():
            optional_score += 1
    
    # Adicionar pontos por imagens (até 10 imagens = 20 pontos)
    try:
        if hasattr(vehicle, 'get_images'):
            image_count = len(vehicle.get_images()) if vehicle.get_images() else 0
        else:
            images = vehicle.get('images', [])
            image_count = len(images) if images else 0
    except:
        image_count = 0
    image_score = min(image_count * 2, 20)  # 2 pontos por imagem, máximo 20
    
    # Calcular score total (60% obrigatórios + 30% opcionais + 10% extras)
    total_score = (
        (required_score / len(required_fields)) * 60 +
        (optional_score / len(optional_fields)) * 30 +
        image_score
    )
    
    return min(int(total_score), 100)
