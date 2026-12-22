import Category from "../../models/categoryModel.js";
import Product from "../../models/productModel.js";

import { validateAddCategory } from "./validationService.js";


export const loadCategoryService = async (req) => {

    const page = Number(req.query.page) || 1
    const limit = 5
    const skip = (page-1) * limit

    const search = req.query.search || "";

    const filter = {}

    if(search){
        filter.categoryName={
            $regex: search,
            $options: "i"
        }
    }

    const totalCategories = await Category.countDocuments(filter)

    const categories = await Category.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const totalPages = Math.ceil(totalCategories / limit)    

    return {
        success: true,
        categories,
        currentPage:page,
        totalPages,
        search,
        limit,
        skip
    };

};

export const addCategoryService = async(req, res) => {

    const errors = await validateAddCategory(req.body)

    
    
    if(Object.keys(errors).length > 0) {
        return {
            success: false,
            errors,
            message:""
        }
    }

    const { categoryName, description, isActive } = req.body;
    
    const name = categoryName.trim();

    const existingCategory = await Category.findOne({
        categoryName:{
            $regex:`^${name}$`,
            $options:"i"
        }
        
    })

    if(existingCategory){
        return {
            success: false,
            errors:{
                categoryName: "Category already exists"
            },
            message: "Category already exists"
        }
    }

    await Category.create({
        categoryName: name,
        description: description.trim(),
        isActive: isActive == "on"
    })

    
    return {
        success : true
    }
}

export const editCategoryService =  async(req, res) => {

    const errors = await validateAddCategory(req.body)
    
    if(Object.keys(errors).length > 0) {
        return {
            success: false,
            errors,
            message:""
        }
    }

    const { categoryName, description ,isActive} = req.body;
    const { id } = req.params

    const name = categoryName.trim();

    const existingCategory = await Category.findOne({
        _id: { $ne: id},
        categoryName: {
            $regex: `^${name}$`,
            $options: "i"
        }

    })

    if(existingCategory){
        return {
            success: false,
            errors:{
                categoryName: "Category already exists."
            },
            message: ""
        }
    }

    await Category.findByIdAndUpdate(id, {
        categoryName: name,
        description: description.trim(),
        isActive: isActive === "on"
    })

    return {
        success: true
    }
}

export const deleteCategoryService = async(req, res) => {
    
    const {id} = req.params;

    const productExists = await Product.exists({
        categoryId : id
    })

    if(productExists){
        return {
            success:false,
            message:"Cannot delete category. Products are available in this category."
        }
    }


    await Category.findByIdAndDelete(id)

    return {
        success:true,
        message:"Category deleted successfully."
    }

}